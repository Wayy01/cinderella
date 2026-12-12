"use server";

import { z } from "zod";
import { normalizePhone } from "@/lib/phone";
import { isIsoDate } from "@/lib/time";
import { createWebBooking, getAvailableSlots } from "../booking";
import { allow, clientIp } from "../rate-limit";

const TEN_MINUTES = 10 * 60_000;
const ONE_HOUR = 60 * 60_000;

export type FetchSlotsResult = { ok: true; slots: number[] } | { ok: false };

export async function fetchSlots(serviceId: number, date: string): Promise<FetchSlotsResult> {
  if (!Number.isInteger(serviceId) || typeof date !== "string" || !isIsoDate(date))
    return { ok: true, slots: [] };
  if (!allow(`slots:${await clientIp()}`, 240, TEN_MINUTES)) return { ok: false };

  try {
    return { ok: true, slots: await getAvailableSlots(serviceId, date) };
  } catch (error) {
    console.error("fetchSlots failed", error);
    return { ok: false };
  }
}

const bookingSchema = z.object({
  serviceId: z.number().int().positive(),
  date: z.string().refine(isIsoDate),
  startMin: z
    .number()
    .int()
    .min(0)
    .max(24 * 60),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(24),
  note: z.string().trim().max(500),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(0),
});

export type SubmitBookingResult =
  | { ok: true; status: "pending" | "confirmed" }
  | {
      ok: false;
      error:
        | "invalid"
        | "phone"
        | "slot_taken"
        | "service_unavailable"
        | "too_many"
        | "rate_limited"
        | "server";
    };

export async function submitBooking(input: z.input<typeof bookingSchema>): Promise<SubmitBookingResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const phone = normalizePhone(parsed.data.phone);
  if (!phone) return { ok: false, error: "phone" };

  // Bookings need no account, so the only brake on a script filling the calendar is per address.
  if (!allow(`booking:${await clientIp()}`, 8, ONE_HOUR)) return { ok: false, error: "rate_limited" };

  try {
    const result = await createWebBooking({
      serviceId: parsed.data.serviceId,
      date: parsed.data.date,
      startMin: parsed.data.startMin,
      name: parsed.data.name,
      phone,
      customerNote: parsed.data.note,
    });
    if (!result.ok) return result;
    return { ok: true, status: result.status === "pending" ? "pending" : "confirmed" };
  } catch (error) {
    console.error("submitBooking failed", error);
    return { ok: false, error: "server" };
  }
}
