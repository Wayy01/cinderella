"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPhone } from "@/lib/phone";
import { formatDate, formatMinutes } from "@/lib/time";
import type { AppointmentRow } from "@/server/admin-data";
import { AppointmentList } from "./appointment-list";
import { useAppointmentUI } from "./appointment-ui";
import { useI18n } from "./i18n";
import { StatusBadge } from "./status";

export function AppointmentsTable({ rows }: { rows: AppointmentRow[] }) {
  const { t, intl } = useI18n();
  const { openDetail } = useAppointmentUI();

  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="md:hidden">
        <AppointmentList rows={rows} empty={t.appointments.empty} showDate />
      </div>

      <div className="hidden md:block">
        {rows.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-muted-foreground">{t.appointments.empty}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4">{t.appointments.when}</TableHead>
                <TableHead>{t.appointments.client}</TableHead>
                <TableHead>{t.appointments.service}</TableHead>
                <TableHead>{t.appointments.source}</TableHead>
                <TableHead className="pr-4 text-right">{t.common.status}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row.id}
                  tabIndex={0}
                  onClick={() => openDetail(row.id)}
                  onKeyDown={(e) => e.key === "Enter" && openDetail(row.id)}
                  className="cursor-pointer focus-visible:bg-muted/60 focus-visible:outline-none"
                >
                  <TableCell className="py-3 pl-4">
                    <span className="block font-medium first-letter:uppercase">
                      {formatDate(row.date, intl, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatMinutes(row.startMin)} - {formatMinutes(row.endMin)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="block font-medium">{row.client.name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatPhone(row.client.phone)}
                    </span>
                  </TableCell>
                  <TableCell>{row.serviceName}</TableCell>
                  <TableCell className="text-muted-foreground">{t.source[row.source]}</TableCell>
                  <TableCell className="pr-4 text-right">
                    <StatusBadge status={row.status} t={t} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
