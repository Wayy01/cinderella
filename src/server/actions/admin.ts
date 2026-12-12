"use server";

import { and, asc, eq, ne, sql } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { LOCALE_COOKIE, LOCALES, type Locale } from "@/lib/i18n";
import { normalizePhone } from "@/lib/phone";
import { isIsoDate } from "@/lib/time";
import { getAppointment, searchClients, type AppointmentRow } from "../admin-data";
import { createSession, destroySession, requireAdmin } from "../auth";
import { BLOCKING_STATUSES, hasConflict, lockDays, upsertClient } from "../booking";
import { TAGS } from "../catalog";
import { hashPassword, verifyPassword } from "../password";
import { clientIp, hit, isLimited, reset } from "../rate-limit";

const { appointments, clients, services, serviceCategories, closures, settings, admins } = schema;

type Result<E extends string = never> = { ok: true } | { ok: false; error: E | "invalid" };

/** Postgres class 23: unique, foreign-key and check violations. */
const isConstraintViolation = (error: unknown) =>
  typeof error === "object" && error !== null && String((error as { code?: unknown }).code).startsWith("23");

const statusSchema = z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]);
const id = z.number().int().positive();

/* ---------- Session ---------- */

const LOGIN_WINDOW_MS = 10 * 60_000;
const MAX_ATTEMPTS_PER_ADDRESS = 8;
// Guards the account itself, so guessing can't be spread across many addresses.
const MAX_ATTEMPTS_PER_USERNAME = 30;

export type LoginState = { error?: "invalid" | "throttled"; username?: string };

/** Only ever send people back into the dashboard, never to an address taken from the URL as-is. */
function safeDestination(value: FormDataEntryValue | null): string {
  const path = typeof value === "string" ? value : "";
  return /^\/admin(\/[\w\-/]*)?(\?[\w\-=&.%]*)?$/.test(path) && !path.startsWith("/admin/login")
    ? path
    : "/admin";
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 60);
  const password = String(formData.get("password") ?? "");
  const byAddress = `login:ip:${await clientIp()}`;
  const byUsername = `login:user:${username}`;

  if (isLimited(byAddress, MAX_ATTEMPTS_PER_ADDRESS) || isLimited(byUsername, MAX_ATTEMPTS_PER_USERNAME)) {
    return { error: "throttled", username };
  }

  const [admin] = await db.select().from(admins).where(eq(admins.username, username));
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    hit(byAddress, LOGIN_WINDOW_MS);
    hit(byUsername, LOGIN_WINDOW_MS);
    return { error: "invalid", username };
  }

  reset(byAddress);
  reset(byUsername);
  await createSession({ adminId: admin.id, name: admin.name, version: admin.sessionVersion });
  redirect(safeDestination(formData.get("next")));
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

export async function setLocale(locale: Locale): Promise<void> {
  if (!LOCALES.includes(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/admin", maxAge: 365 * 86_400, sameSite: "lax" });
  refresh();
}

/* ---------- Appointments ---------- */

const appointmentSchema = z.object({
  id: id.optional(),
  clientId: id.optional(),
  name: z.string().trim().max(80),
  phone: z.string().trim().max(24),
  serviceId: id,
  date: z.string().refine(isIsoDate),
  startMin: z.number().int().min(0).max(1439),
  durationMin: z.number().int().min(5).max(720),
  status: statusSchema,
  internalNote: z.string().trim().max(1000),
  force: z.boolean(),
});

export type SaveAppointmentResult =
  | { ok: true; appointment: AppointmentRow }
  | { ok: false; error: "invalid" | "phone" | "conflict" };

export async function saveAppointment(
  input: z.input<typeof appointmentSchema>,
): Promise<SaveAppointmentResult> {
  await requireAdmin();
  const parsed = appointmentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const data = parsed.data;

  const [service] = await db.select().from(services).where(eq(services.id, data.serviceId));
  if (!service) return { ok: false, error: "invalid" };

  let phone: string | null = null;
  if (!data.id && !data.clientId) {
    if (data.name.length < 2) return { ok: false, error: "invalid" };
    phone = normalizePhone(data.phone);
    if (!phone) return { ok: false, error: "phone" };
  }

  const timing = {
    serviceId: service.id,
    serviceName: service.name,
    date: data.date,
    startMin: data.startMin,
    endMin: data.startMin + data.durationMin,
    status: data.status,
    internalNote: data.internalNote,
  };

  // Same lock as the public booking, so the dashboard and the site can't both take one slot.
  const outcome = await db.transaction(async (tx): Promise<number | "invalid" | "conflict"> => {
    const [current] = data.id ? await tx.select().from(appointments).where(eq(appointments.id, data.id)) : [];
    if (data.id && !current) return "invalid";
    await lockDays(tx, current ? [data.date, current.date] : [data.date]);

    if (
      !data.force &&
      BLOCKING_STATUSES.includes(data.status) &&
      (await hasConflict(tx, data.date, data.startMin, data.durationMin, data.id))
    ) {
      return "conflict";
    }

    if (current) {
      await tx
        .update(appointments)
        .set({
          ...timing,
          // Keep a price the salon may have agreed on unless the service itself changed.
          priceCents: current.serviceId === service.id ? current.priceCents : service.priceCents,
          updatedAt: new Date(),
        })
        .where(eq(appointments.id, current.id));
      return current.id;
    }

    const clientId = data.clientId ?? (await upsertClient(tx, data.name, phone!)).id;
    const [created] = await tx
      .insert(appointments)
      .values({ ...timing, clientId, source: "admin", priceCents: service.priceCents })
      .returning({ id: appointments.id });
    return created.id;
  });
  if (typeof outcome === "string") return { ok: false, error: outcome };
  const appointmentId = outcome;

  refresh();
  return { ok: true, appointment: (await getAppointment(appointmentId))! };
}

export type SetStatusResult =
  | { ok: true; appointment: AppointmentRow }
  | { ok: false; error: "invalid" | "conflict" };

export async function setAppointmentStatus(
  appointmentId: number,
  status: z.infer<typeof statusSchema>,
): Promise<SetStatusResult> {
  await requireAdmin();
  if (!id.safeParse(appointmentId).success || !statusSchema.safeParse(status).success) {
    return { ok: false, error: "invalid" };
  }

  const outcome = await db.transaction(async (tx): Promise<"ok" | "invalid" | "conflict"> => {
    const [current] = await tx.select().from(appointments).where(eq(appointments.id, appointmentId));
    if (!current) return "invalid";
    await lockDays(tx, [current.date]);

    // Bringing a cancelled or missed appointment back would take a slot someone else may now hold.
    const reoccupies = BLOCKING_STATUSES.includes(status) && !BLOCKING_STATUSES.includes(current.status);
    if (
      reoccupies &&
      (await hasConflict(tx, current.date, current.startMin, current.endMin - current.startMin, current.id))
    ) {
      return "conflict";
    }

    await tx
      .update(appointments)
      .set({ status, updatedAt: new Date() })
      .where(eq(appointments.id, appointmentId));
    return "ok";
  });
  if (outcome !== "ok") return { ok: false, error: outcome };

  refresh();
  return { ok: true, appointment: (await getAppointment(appointmentId))! };
}

export async function saveInternalNote(appointmentId: number, note: string): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({ appointmentId: id, note: z.string().trim().max(1000) })
    .safeParse({ appointmentId, note });
  if (!parsed.success) return { ok: false, error: "invalid" };
  await db
    .update(appointments)
    .set({ internalNote: parsed.data.note, updatedAt: new Date() })
    .where(eq(appointments.id, appointmentId));
  refresh();
  return { ok: true };
}

export async function deleteAppointment(appointmentId: number): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(appointmentId).success) return { ok: false, error: "invalid" };
  await db.delete(appointments).where(eq(appointments.id, appointmentId));
  refresh();
  return { ok: true };
}

export async function fetchAppointment(appointmentId: number): Promise<AppointmentRow | null> {
  await requireAdmin();
  return id.safeParse(appointmentId).success ? getAppointment(appointmentId) : null;
}

export async function findClients(q: string) {
  await requireAdmin();
  return searchClients(String(q).slice(0, 60));
}

/* ---------- Clients ---------- */

const clientSchema = z.object({
  id: id.optional(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(24),
  email: z.union([z.literal(""), z.email().max(120)]),
  notes: z.string().trim().max(4000),
});

export async function saveClient(
  input: z.input<typeof clientSchema>,
): Promise<{ ok: true; id: number } | { ok: false; error: "invalid" | "phone" | "duplicate" }> {
  await requireAdmin();
  const parsed = clientSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const phone = normalizePhone(parsed.data.phone);
  if (!phone) return { ok: false, error: "phone" };

  const [taken] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(and(eq(clients.phone, phone), parsed.data.id ? ne(clients.id, parsed.data.id) : undefined));
  if (taken) return { ok: false, error: "duplicate" };

  const values = {
    name: parsed.data.name,
    phone,
    email: parsed.data.email || null,
    notes: parsed.data.notes,
  };
  let clientId = parsed.data.id;
  try {
    if (clientId) {
      await db.update(clients).set(values).where(eq(clients.id, clientId));
    } else {
      [{ id: clientId }] = await db.insert(clients).values(values).returning({ id: clients.id });
    }
  } catch (error) {
    // Two saves with the same number can both pass the check above; the unique index settles it.
    if (isConstraintViolation(error)) return { ok: false, error: "duplicate" };
    throw error;
  }
  refresh();
  return { ok: true, id: clientId };
}

export async function saveClientNotes(clientId: number, notes: string): Promise<Result> {
  await requireAdmin();
  const parsed = z
    .object({ clientId: id, notes: z.string().trim().max(4000) })
    .safeParse({ clientId, notes });
  if (!parsed.success) return { ok: false, error: "invalid" };
  await db.update(clients).set({ notes: parsed.data.notes }).where(eq(clients.id, clientId));
  refresh();
  return { ok: true };
}

export async function deleteClient(clientId: number): Promise<void> {
  await requireAdmin();
  if (!id.safeParse(clientId).success) return;
  await db.delete(clients).where(eq(clients.id, clientId));
  redirect("/admin/clienti");
}

/* ---------- Services ---------- */

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function uniqueSlug(table: typeof services | typeof serviceCategories, name: string): Promise<string> {
  const base = slugify(name) || "voce";
  const existing = new Set((await db.select({ slug: table.slug }).from(table)).map((r) => r.slug));
  let slug = base;
  for (let n = 2; existing.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

const serviceSchema = z.object({
  id: id.optional(),
  categoryId: id,
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(600),
  durationMin: z.number().int().min(5).max(720),
  priceCents: z.number().int().min(0).max(1_000_000).nullable(),
  priceFrom: z.boolean(),
  active: z.boolean(),
});

export async function saveService(input: z.input<typeof serviceSchema>): Promise<Result> {
  await requireAdmin();
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { id: serviceId, ...values } = parsed.data;

  try {
    if (serviceId) {
      await db.update(services).set(values).where(eq(services.id, serviceId));
    } else {
      const siblings = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.categoryId, values.categoryId));
      await db
        .insert(services)
        .values({ ...values, slug: await uniqueSlug(services, values.name), sort: siblings.length });
    }
  } catch (error) {
    // The category was deleted in another tab while this form was open.
    if (isConstraintViolation(error)) return { ok: false, error: "invalid" };
    throw error;
  }
  updateTag(TAGS.catalog);
  return { ok: true };
}

export async function setServiceActive(serviceId: number, active: boolean): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(serviceId).success) return { ok: false, error: "invalid" };
  await db
    .update(services)
    .set({ active: Boolean(active) })
    .where(eq(services.id, serviceId));
  updateTag(TAGS.catalog);
  return { ok: true };
}

export async function moveService(serviceId: number, direction: -1 | 1): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(serviceId).success || (direction !== -1 && direction !== 1))
    return { ok: false, error: "invalid" };
  const [service] = await db.select().from(services).where(eq(services.id, serviceId));
  if (!service) return { ok: false, error: "invalid" };

  const siblings = await db
    .select({ id: services.id })
    .from(services)
    .where(eq(services.categoryId, service.categoryId))
    .orderBy(asc(services.sort), asc(services.id));
  const from = siblings.findIndex((s) => s.id === serviceId);
  const to = from + direction;
  if (to < 0 || to >= siblings.length) return { ok: true };

  [siblings[from], siblings[to]] = [siblings[to], siblings[from]];
  await db.transaction(async (tx) => {
    for (const [sort, sibling] of siblings.entries()) {
      await tx.update(services).set({ sort }).where(eq(services.id, sibling.id));
    }
  });
  updateTag(TAGS.catalog);
  return { ok: true };
}

export async function deleteService(serviceId: number): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(serviceId).success) return { ok: false, error: "invalid" };
  await db.delete(services).where(eq(services.id, serviceId));
  updateTag(TAGS.catalog);
  return { ok: true };
}

const categorySchema = z.object({
  id: id.optional(),
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300),
});

export async function saveCategory(input: z.input<typeof categorySchema>): Promise<Result> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { id: categoryId, ...values } = parsed.data;

  if (categoryId) {
    await db.update(serviceCategories).set(values).where(eq(serviceCategories.id, categoryId));
  } else {
    const all = await db.select({ id: serviceCategories.id }).from(serviceCategories);
    await db
      .insert(serviceCategories)
      .values({ ...values, slug: await uniqueSlug(serviceCategories, values.name), sort: all.length });
  }
  updateTag(TAGS.catalog);
  return { ok: true };
}

export async function deleteCategory(categoryId: number): Promise<Result<"not_empty">> {
  await requireAdmin();
  if (!id.safeParse(categoryId).success) return { ok: false, error: "invalid" };
  const [child] = await db
    .select({ id: services.id })
    .from(services)
    .where(eq(services.categoryId, categoryId))
    .limit(1);
  if (child) return { ok: false, error: "not_empty" };
  await db.delete(serviceCategories).where(eq(serviceCategories.id, categoryId));
  updateTag(TAGS.catalog);
  return { ok: true };
}

/* ---------- Settings ---------- */

async function writeSetting(key: string, value: unknown) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
  updateTag(TAGS.settings);
}

const hoursSchema = z
  .array(
    z.object({
      open: z.boolean(),
      from: z.number().int().min(0).max(1439),
      to: z.number().int().min(1).max(1440),
    }),
  )
  .length(7)
  .refine((days) => days.every((d) => !d.open || d.to > d.from));

export async function saveHours(input: z.input<typeof hoursSchema>): Promise<Result> {
  await requireAdmin();
  const parsed = hoursSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  await writeSetting("hours", parsed.data);
  return { ok: true };
}

const bookingSchema = z.object({
  slotInterval: z.number().refine((v) => [15, 20, 30, 45, 60].includes(v)),
  capacity: z.number().int().min(1).max(20),
  minLeadMinutes: z
    .number()
    .int()
    .min(0)
    .max(7 * 1440),
  maxDaysAhead: z.number().int().min(1).max(365),
  autoConfirm: z.boolean(),
});

export async function saveBookingRules(input: z.input<typeof bookingSchema>): Promise<Result> {
  await requireAdmin();
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  await writeSetting("booking", parsed.data);
  return { ok: true };
}

const contactSchema = z.object({
  phone: z.string().trim().max(24),
  email: z.union([z.literal(""), z.email().max(120)]),
  street: z.string().trim().min(2).max(120),
  zip: z.string().trim().min(2).max(10),
  city: z.string().trim().min(2).max(60),
  province: z.string().trim().max(4),
  instagram: z
    .string()
    .trim()
    .max(40)
    .transform((v) => v.replace(/^@/, "")),
  tiktok: z
    .string()
    .trim()
    .max(40)
    .transform((v) => v.replace(/^@/, "")),
});

export async function saveContact(input: z.input<typeof contactSchema>): Promise<Result<"phone">> {
  await requireAdmin();
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const phone = parsed.data.phone ? normalizePhone(parsed.data.phone) : "";
  if (phone === null) return { ok: false, error: "phone" };
  await writeSetting("contact", { ...parsed.data, phone });
  return { ok: true };
}

const closureSchema = z
  .object({
    startDate: z.string().refine(isIsoDate),
    endDate: z.string().refine(isIsoDate),
    reason: z.string().trim().max(80),
  })
  .refine((c) => c.endDate >= c.startDate);

export async function addClosure(input: z.input<typeof closureSchema>): Promise<Result> {
  await requireAdmin();
  const parsed = closureSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  await db.insert(closures).values(parsed.data);
  updateTag(TAGS.closures);
  return { ok: true };
}

export async function deleteClosure(closureId: number): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(closureId).success) return { ok: false, error: "invalid" };
  await db.delete(closures).where(eq(closures.id, closureId));
  updateTag(TAGS.closures);
  return { ok: true };
}

/* ---------- Account ---------- */

export async function saveDisplayName(name: string): Promise<Result> {
  const session = await requireAdmin();
  const parsed = z.string().trim().min(2).max(60).safeParse(name);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const [admin] = await db
    .update(admins)
    .set({ name: parsed.data })
    .where(eq(admins.id, session.adminId))
    .returning({ version: admins.sessionVersion });
  // The name lives in the session token, so reissue it.
  await createSession({ adminId: session.adminId, name: parsed.data, version: admin.version });
  refresh();
  return { ok: true };
}

export async function changePassword(current: string, next: string): Promise<Result<"wrong_password">> {
  const session = await requireAdmin();
  if (typeof next !== "string" || next.length < 8 || next.length > 200)
    return { ok: false, error: "invalid" };
  const [admin] = await db.select().from(admins).where(eq(admins.id, session.adminId));
  if (!admin || !(await verifyPassword(String(current), admin.passwordHash))) {
    return { ok: false, error: "wrong_password" };
  }
  // Raising the version signs out every other device; this one gets a fresh token.
  const [updated] = await db
    .update(admins)
    .set({ passwordHash: await hashPassword(next), sessionVersion: sql`${admins.sessionVersion} + 1` })
    .where(eq(admins.id, session.adminId))
    .returning({ version: admins.sessionVersion });
  await createSession({ adminId: session.adminId, name: session.name, version: updated.version });
  return { ok: true };
}
