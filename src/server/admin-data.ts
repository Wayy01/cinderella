import "server-only";
import { and, asc, count, desc, eq, gte, ilike, inArray, lt, lte, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { AppointmentStatus } from "@/db/schema";
import { addDays, salonNow, startOfMonth, startOfWeek } from "@/lib/time";

const { appointments, clients, services, serviceCategories } = schema;

export type AppointmentRow = {
  id: number;
  date: string;
  startMin: number;
  endMin: number;
  status: AppointmentStatus;
  source: "web" | "admin";
  serviceId: number | null;
  serviceName: string;
  bookedName: string | null;
  priceCents: number | null;
  customerNote: string;
  internalNote: string;
  createdAt: string;
  client: { id: number; name: string; phone: string };
};

const appointmentColumns = {
  id: appointments.id,
  date: appointments.date,
  startMin: appointments.startMin,
  endMin: appointments.endMin,
  status: appointments.status,
  source: appointments.source,
  serviceId: appointments.serviceId,
  serviceName: appointments.serviceName,
  bookedName: appointments.bookedName,
  priceCents: appointments.priceCents,
  customerNote: appointments.customerNote,
  internalNote: appointments.internalNote,
  createdAt: sql<string>`to_char(${appointments.createdAt} at time zone 'Europe/Rome', 'YYYY-MM-DD"T"HH24:MI')`,
  client: { id: clients.id, name: clients.name, phone: clients.phone },
};

const appointmentQuery = () =>
  db.select(appointmentColumns).from(appointments).innerJoin(clients, eq(appointments.clientId, clients.id));

const chronological = [asc(appointments.date), asc(appointments.startMin)];

/** Matches name or phone containing the term, with `%` and `_` in the term taken literally. */
function clientSearch(term: string) {
  const literal = (value: string) => `%${value.replace(/[\\%_]/g, "\\$&")}%`;
  return or(ilike(clients.name, literal(term)), ilike(clients.phone, literal(term.replace(/\s/g, ""))));
}

export async function getAppointment(id: number): Promise<AppointmentRow | null> {
  const [row] = await appointmentQuery().where(eq(appointments.id, id));
  return row ?? null;
}

export async function getAppointmentsBetween(from: string, to: string): Promise<AppointmentRow[]> {
  return appointmentQuery()
    .where(and(gte(appointments.date, from), lte(appointments.date, to)))
    .orderBy(...chronological);
}

export const PAGE_SIZE = 25;

export type AppointmentScope = "upcoming" | "past" | "all";

export async function listAppointments(filters: {
  scope: AppointmentScope;
  status?: AppointmentStatus;
  q?: string;
  page: number;
}): Promise<{ rows: AppointmentRow[]; total: number }> {
  const today = salonNow().date;
  const search = filters.q?.trim();
  const where = and(
    filters.scope === "upcoming" ? gte(appointments.date, today) : undefined,
    filters.scope === "past" ? lt(appointments.date, today) : undefined,
    filters.status ? eq(appointments.status, filters.status) : undefined,
    search ? clientSearch(search) : undefined,
  );

  const [rows, [{ total }]] = await Promise.all([
    appointmentQuery()
      .where(where)
      .orderBy(
        ...(filters.scope === "upcoming"
          ? chronological
          : [desc(appointments.date), desc(appointments.startMin)]),
      )
      .limit(PAGE_SIZE)
      .offset((filters.page - 1) * PAGE_SIZE),
    db
      .select({ total: count() })
      .from(appointments)
      .innerJoin(clients, eq(appointments.clientId, clients.id))
      .where(where),
  ]);
  return { rows, total };
}

const NOT_CANCELLED: AppointmentStatus[] = ["pending", "confirmed", "completed", "no_show"];

export async function getOverview() {
  const now = salonNow();
  const weekStart = startOfWeek(now.date);
  const trendStart = addDays(weekStart, -7 * 7);

  const [today, upcoming, pending, [week], [newClients], trendRows] = await Promise.all([
    appointmentQuery()
      .where(and(eq(appointments.date, now.date), inArray(appointments.status, NOT_CANCELLED)))
      .orderBy(...chronological),
    appointmentQuery()
      .where(
        and(
          gte(appointments.date, addDays(now.date, 1)),
          lte(appointments.date, addDays(now.date, 14)),
          inArray(appointments.status, ["pending", "confirmed"]),
        ),
      )
      .orderBy(...chronological)
      .limit(6),
    appointmentQuery()
      .where(and(eq(appointments.status, "pending"), gte(appointments.date, now.date)))
      .orderBy(...chronological)
      .limit(6),
    db
      .select({ value: count() })
      .from(appointments)
      .where(
        and(
          gte(appointments.date, weekStart),
          lte(appointments.date, addDays(weekStart, 6)),
          inArray(appointments.status, NOT_CANCELLED),
        ),
      ),
    db
      .select({ value: count() })
      .from(clients)
      .where(
        gte(
          sql`(${clients.createdAt} at time zone 'Europe/Rome')::date`,
          sql`${startOfMonth(now.date)}::date`,
        ),
      ),
    db
      .select({
        week: sql<string>`to_char(date_trunc('week', ${appointments.date}::timestamp), 'YYYY-MM-DD')`,
        value: count(),
      })
      .from(appointments)
      .where(
        and(
          gte(appointments.date, trendStart),
          lte(appointments.date, addDays(weekStart, 6)),
          inArray(appointments.status, NOT_CANCELLED),
        ),
      )
      .groupBy(sql`1`),
  ]);

  const byWeek = new Map(trendRows.map((r) => [r.week, r.value]));
  const trend = Array.from({ length: 8 }, (_, i) => {
    const start = addDays(trendStart, i * 7);
    return { week: start, value: byWeek.get(start) ?? 0 };
  });

  return {
    now,
    today,
    upcoming,
    pending,
    weekCount: week.value,
    newClients: newClients.value,
    trend,
  };
}

export type ClientListRow = {
  id: number;
  name: string;
  phone: string;
  total: number;
  lastVisit: string | null;
  nextVisit: string | null;
};

export async function listClients(filters: {
  q?: string;
  page: number;
}): Promise<{ rows: ClientListRow[]; total: number }> {
  const today = salonNow().date;
  const search = filters.q?.trim();
  const where = search ? clientSearch(search) : undefined;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: clients.id,
        name: clients.name,
        phone: clients.phone,
        total: sql<number>`count(${appointments.id}) filter (where ${appointments.status} <> 'cancelled')::int`,
        lastVisit: sql<
          string | null
        >`max(${appointments.date}) filter (where ${appointments.date} < ${today} and ${appointments.status} in ('confirmed', 'completed'))::text`,
        nextVisit: sql<
          string | null
        >`min(${appointments.date}) filter (where ${appointments.date} >= ${today} and ${appointments.status} in ('pending', 'confirmed'))::text`,
      })
      .from(clients)
      .leftJoin(appointments, eq(appointments.clientId, clients.id))
      .where(where)
      .groupBy(clients.id)
      .orderBy(asc(clients.name))
      .limit(PAGE_SIZE)
      .offset((filters.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(clients).where(where),
  ]);
  return { rows, total };
}

export async function getClientProfile(id: number) {
  const [[client], history] = await Promise.all([
    db.select().from(clients).where(eq(clients.id, id)),
    appointmentQuery()
      .where(eq(appointments.clientId, id))
      .orderBy(desc(appointments.date), desc(appointments.startMin)),
  ]);
  if (!client) return null;

  return {
    client: {
      id: client.id,
      name: client.name,
      phone: client.phone,
      email: client.email ?? "",
      notes: client.notes,
      createdAt: client.createdAt.toISOString(),
    },
    history,
  };
}

export async function searchClients(q: string) {
  const term = q.trim();
  if (term.length < 2) return [];
  return db
    .select({ id: clients.id, name: clients.name, phone: clients.phone })
    .from(clients)
    .where(clientSearch(term))
    .orderBy(asc(clients.name))
    .limit(6);
}

export type AdminService = {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  durationMin: number;
  priceCents: number | null;
  priceFrom: boolean;
  active: boolean;
};

export type AdminCategory = {
  id: number;
  name: string;
  description: string;
  services: AdminService[];
};

/** Every category and service, including inactive ones, for the dashboard. */
export async function getAdminCatalog(): Promise<AdminCategory[]> {
  const [categories, rows] = await Promise.all([
    db.select().from(serviceCategories).orderBy(asc(serviceCategories.sort), asc(serviceCategories.id)),
    db.select().from(services).orderBy(asc(services.sort), asc(services.id)),
  ]);
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    services: rows
      .filter((s) => s.categoryId === c.id)
      .map(({ id, categoryId, name, description, durationMin, priceCents, priceFrom, active }) => ({
        id,
        categoryId,
        name,
        description,
        durationMin,
        priceCents,
        priceFrom,
        active,
      })),
  }));
}
