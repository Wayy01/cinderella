import { WEEKDAYS_IT, type DayHours } from "./settings";
import { formatMinutes } from "./time";

const range = (d: DayHours) => `${formatMinutes(d.from)} - ${formatMinutes(d.to)}`;

/** One row per weekday, as on the sign at the salon door. */
export function weekRows(hours: DayHours[]): { day: string; value: string; open: boolean }[] {
  return hours.map((d, i) => ({ day: WEEKDAYS_IT[i], value: d.open ? range(d) : "Chiuso", open: d.open }));
}

/** Open days only, with consecutive days sharing the same hours merged: "Mar - Ven 09:30 - 18:30". */
export function hoursSummary(hours: DayHours[]): string[] {
  const groups: { from: number; to: number; value: string }[] = [];
  hours.forEach((d, i) => {
    if (!d.open) return;
    const last = groups.at(-1);
    if (last && last.to === i - 1 && last.value === range(d)) last.to = i;
    else groups.push({ from: i, to: i, value: range(d) });
  });
  const short = (i: number) => WEEKDAYS_IT[i].slice(0, 3);
  return groups.map(
    (g) => `${g.from === g.to ? short(g.from) : `${short(g.from)} - ${short(g.to)}`} ${g.value}`,
  );
}
