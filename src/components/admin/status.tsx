import { cn } from "cn";
import type { AppointmentStatus } from "@/db/schema";
import type { Dictionary } from "@/lib/i18n";

export const STATUSES: AppointmentStatus[] = ["pending", "confirmed", "completed", "cancelled", "no_show"];

const badge: Record<AppointmentStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  completed: "bg-stone-200 text-stone-700",
  cancelled: "bg-rose-100 text-rose-800",
  no_show: "bg-orange-100 text-orange-900",
};

/** Calendar blocks: tinted fill with a solid edge so status reads at a glance. */
export const statusBlock: Record<AppointmentStatus, string> = {
  pending: "border-l-amber-500 bg-amber-50 text-amber-950 hover:bg-amber-100",
  confirmed: "border-l-emerald-600 bg-emerald-50 text-emerald-950 hover:bg-emerald-100",
  completed: "border-l-stone-400 bg-stone-100 text-stone-700 hover:bg-stone-200",
  cancelled: "border-l-rose-400 bg-rose-50 text-rose-900 line-through opacity-70 hover:bg-rose-100",
  no_show: "border-l-orange-500 bg-orange-50 text-orange-950 hover:bg-orange-100",
};

export function StatusBadge({
  status,
  t,
  className,
}: {
  status: AppointmentStatus;
  t: Dictionary;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5.5 shrink-0 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap",
        badge[status],
        className,
      )}
    >
      {t.status[status]}
    </span>
  );
}
