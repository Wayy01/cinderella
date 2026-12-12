import type { BookingRules, DayHours } from "./settings";
import { addDays, diffDays, salonNow, weekdayIndex } from "./time";

export type Busy = { startMin: number; endMin: number };

export type DayContext = {
  date: string;
  hours: DayHours[];
  rules: BookingRules;
  closures: { startDate: string; endDate: string }[];
  now?: Date;
};

export function isClosedOn(date: string, closures: { startDate: string; endDate: string }[]): boolean {
  return closures.some((c) => c.startDate <= date && date <= c.endDate);
}

/**
 * Earliest bookable minute on `date`, counted from that day's midnight. The notice period is
 * measured in real elapsed time, so a 24-hour notice at 18:00 also rules out tomorrow morning.
 */
function earliestStart(date: string, rules: BookingRules, now: { date: string; minutes: number }): number {
  return now.minutes + rules.minLeadMinutes - diffDays(now.date, date) * 1440;
}

/** Whether the public calendar may offer this day at all, before looking at bookings. */
export function isBookableDay({ date, hours, rules, closures, now }: DayContext): boolean {
  const today = salonNow(now);
  if (date < today.date || date > addDays(today.date, rules.maxDaysAhead)) return false;
  const day = hours[weekdayIndex(date)];
  if (!day.open || day.to <= earliestStart(date, rules, today)) return false;
  return !isClosedOn(date, closures);
}

function peakOverlap(start: number, end: number, busy: Busy[]): number {
  // Concurrency inside [start, end) can only rise at `start` or where another booking begins.
  const points = [start, ...busy.map((b) => b.startMin).filter((s) => s > start && s < end)];
  return Math.max(...points.map((p) => busy.filter((b) => b.startMin <= p && p < b.endMin).length));
}

export function fits(start: number, duration: number, busy: Busy[], capacity: number): boolean {
  return peakOverlap(start, start + duration, busy) < capacity;
}

export function computeSlots(ctx: DayContext & { durationMin: number; busy: Busy[] }): number[] {
  if (!isBookableDay(ctx)) return [];
  const { from, to } = ctx.hours[weekdayIndex(ctx.date)];
  const earliest = earliestStart(ctx.date, ctx.rules, salonNow(ctx.now));

  const slots: number[] = [];
  for (let start = from; start + ctx.durationMin <= to; start += ctx.rules.slotInterval) {
    if (start >= earliest && fits(start, ctx.durationMin, ctx.busy, ctx.rules.capacity)) slots.push(start);
  }
  return slots;
}
