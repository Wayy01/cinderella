"use client";

import { formatDate, formatMinutes } from "@/lib/time";
import type { AppointmentRow } from "@/server/admin-data";
import { useAppointmentUI } from "./appointment-ui";
import { useI18n } from "./i18n";
import { StatusBadge } from "./status";

/** Compact clickable rows; each opens the appointment detail panel. */
export function AppointmentList({
  rows,
  empty,
  showDate = false,
  showClient = true,
}: {
  rows: AppointmentRow[];
  empty: string;
  showDate?: boolean;
  showClient?: boolean;
}) {
  const { t, intl } = useI18n();
  const { openDetail } = useAppointmentUI();

  if (rows.length === 0) {
    return <p className="px-4 py-10 text-center text-sm text-muted-foreground">{empty}</p>;
  }

  return (
    <ul className="divide-y">
      {rows.map((row) => (
        <li key={row.id}>
          <button
            type="button"
            onClick={() => openDetail(row.id)}
            className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
          >
            <span className="w-[4.5rem] shrink-0 text-sm tabular-nums">
              {showDate && (
                <span className="block text-xs text-muted-foreground first-letter:uppercase">
                  {formatDate(row.date, intl, { weekday: "short", day: "numeric", month: "short" })}
                </span>
              )}
              <span className="font-medium">{formatMinutes(row.startMin)}</span>
              {!showDate && (
                <span className="block text-xs text-muted-foreground">{formatMinutes(row.endMin)}</span>
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {showClient ? row.client.name : row.serviceName}
              </span>
              {showClient && (
                <span className="block truncate text-sm text-muted-foreground">{row.serviceName}</span>
              )}
            </span>
            <StatusBadge status={row.status} t={t} />
          </button>
        </li>
      ))}
    </ul>
  );
}
