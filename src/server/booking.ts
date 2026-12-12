import "server-only";
import { and, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { AppointmentStatus } from "@/db/schema";
import { computeSlots, fits, type Busy } from "@/lib/slots";
import { salonNow } from "@/lib/time";
import { getClosures, getSettings } from "./catalog";

/** Statuses that occupy a chair. Cancelled and no-show bookings free their slot. */
export const BLOCKING_STATUSES: AppointmentStatus[] = ["pending", "confirmed", "completed"];

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Serialises everything that reads availability and then writes, per calendar day.
 * Every path that can add or move a booking (site and dashboard) must hold this first,
 * otherwise two requests can both see the same free slot.
 */
export async function lockDays(tx: Tx, dates: string[]): Promise<void> {
  // Sorted so two transactions needing the same pair of days can never deadlock.
  for (const date of [...new Set(dates)].sort()) {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`booking:${date}`}))`);
  }
}

async function getBusy(runner: typeof db | Tx, date: string, excludeId?: number): Promise<Busy[]> {
  return runner
    .select({ startMin: schema.appointments.startMin, endMin: schema.appointments.endMin })
    .from(schema.appointments)
    .where(
      and(
        eq(schema.appointments.date, date),
        inArray(schema.appointments.status, BLOCKING_STATUSES),
        excludeId ? ne(schema.appointments.id, excludeId) : undefined,
      ),
    );
}

export async function getAvailableSlots(serviceId: number, date: string): Promise<number[]> {
  const [settings, closures, busy, [service]] = await Promise.all([
    getSettings(),
    getClosures(),
    getBusy(db, date),
    db
      .select({ durationMin: schema.services.durationMin })
      .from(schema.services)
      .where(and(eq(schema.services.id, serviceId), eq(schema.services.active, true))),
  ]);
  if (!service) return [];

  return computeSlots({
    date,
    hours: settings.hours,
    rules: settings.booking,
    closures,
    durationMin: service.durationMin,
    busy,
  });
}

export type BookingInput = {
  serviceId: number;
  date: string;
  startMin: number;
  name: string;
  phone: string;
  customerNote?: string;
};

export type BookingResult =
  | { ok: true; id: number; status: AppointmentStatus }
  | { ok: false; error: "service_unavailable" | "slot_taken" | "too_many" };

const MAX_UPCOMING_PER_PHONE = 3;

/** Public booking: the slot is re-validated inside a lock so two people can't take the same chair. */
export async function createWebBooking(input: BookingInput): Promise<BookingResult> {
  const [settings, closures] = await Promise.all([getSettings(), getClosures()]);

  return db.transaction(async (tx) => {
    // Per-phone first, so parallel requests on different days can't slip past the per-phone cap.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`client:${input.phone}`}))`);
    await lockDays(tx, [input.date]);

    const [service] = await tx
      .select()
      .from(schema.services)
      .where(and(eq(schema.services.id, input.serviceId), eq(schema.services.active, true)));
    if (!service) return { ok: false, error: "service_unavailable" };

    const slots = computeSlots({
      date: input.date,
      hours: settings.hours,
      rules: settings.booking,
      closures,
      durationMin: service.durationMin,
      busy: await getBusy(tx, input.date),
    });
    if (!slots.includes(input.startMin)) return { ok: false, error: "slot_taken" };

    const client = await upsertClient(tx, input.name, input.phone);

    const [{ upcoming }] = await tx
      .select({ upcoming: sql<number>`count(*)::int` })
      .from(schema.appointments)
      .where(
        and(
          eq(schema.appointments.clientId, client.id),
          gte(schema.appointments.date, salonNow().date),
          inArray(schema.appointments.status, ["pending", "confirmed"]),
        ),
      );
    if (upcoming >= MAX_UPCOMING_PER_PHONE) return { ok: false, error: "too_many" };

    const status: AppointmentStatus = settings.booking.autoConfirm ? "confirmed" : "pending";
    const [created] = await tx
      .insert(schema.appointments)
      .values({
        clientId: client.id,
        serviceId: service.id,
        serviceName: service.name,
        bookedName: input.name,
        date: input.date,
        startMin: input.startMin,
        endMin: input.startMin + service.durationMin,
        status,
        source: "web",
        priceCents: service.priceCents,
        customerNote: input.customerNote ?? "",
      })
      .returning({ id: schema.appointments.id });

    return { ok: true, id: created.id, status };
  });
}

/** Finds the client by phone or creates one. An existing client keeps the name the salon has on file. */
export async function upsertClient(runner: typeof db | Tx, name: string, phone: string) {
  const [created] = await runner
    .insert(schema.clients)
    .values({ name, phone })
    .onConflictDoNothing({ target: schema.clients.phone })
    .returning();
  if (created) return created;

  const [existing] = await runner.select().from(schema.clients).where(eq(schema.clients.phone, phone));
  return existing;
}

/** Whether a time collides with capacity. Call it while holding the day's lock. */
export async function hasConflict(
  tx: Tx,
  date: string,
  startMin: number,
  durationMin: number,
  excludeId?: number,
): Promise<boolean> {
  const [settings, busy] = await Promise.all([getSettings(), getBusy(tx, date, excludeId)]);
  return !fits(startMin, durationMin, busy, settings.booking.capacity);
}
