import "server-only";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { AppointmentStatus } from "@/db/schema";
import { fits, type Busy } from "@/lib/slots";
import { getSettings } from "./catalog";

/** Statuses that occupy a chair. Cancelled and no-show bookings free their slot. */
export const BLOCKING_STATUSES: AppointmentStatus[] = ["pending", "confirmed", "completed"];

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Lock each day before checking for conflicts and saving an appointment. */
export async function lockDays(tx: Tx, dates: string[]): Promise<void> {
  // Sorted so two transactions needing the same pair of days can never deadlock.
  for (const date of [...new Set(dates)].sort()) {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`booking:${date}`}))`);
  }
}

async function getBusy(tx: Tx, date: string, excludeId?: number): Promise<Busy[]> {
  return tx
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

/** Finds the client by phone or creates one. An existing client keeps the name the salon has on file. */
export async function upsertClient(tx: Tx, name: string, phone: string) {
  const [created] = await tx
    .insert(schema.clients)
    .values({ name, phone })
    .onConflictDoNothing({ target: schema.clients.phone })
    .returning();
  if (created) return created;

  const [existing] = await tx.select().from(schema.clients).where(eq(schema.clients.phone, phone));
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
