"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useTransition, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import type { DayHours } from "@/lib/settings";
import { addDays, formatDate, formatMinutes, startOfWeek, weekdayIndex } from "@/lib/time";
import type { AppointmentRow } from "@/server/admin-data";
import { useAppointmentUI } from "./appointment-ui";
import { useI18n } from "./i18n";
import { statusBlock } from "./status";

export type AgendaViewMode = "settimana" | "giorno" | "elenco";

const HOUR_PX = 64;

/** Places overlapping appointments side by side: each gets a lane within its cluster of overlaps. */
function layout(rows: AppointmentRow[]) {
  const sorted = [...rows].sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
  const placed: { row: AppointmentRow; lane: number; lanes: number }[] = [];
  let cluster: typeof placed = [];
  let clusterEnd = -1;
  let laneEnds: number[] = [];

  const flush = () => {
    for (const item of cluster) item.lanes = laneEnds.length;
    placed.push(...cluster);
    cluster = [];
    laneEnds = [];
  };

  for (const row of sorted) {
    if (cluster.length > 0 && row.startMin >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= row.startMin);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = row.endMin;
    clusterEnd = Math.max(clusterEnd, row.endMin);
    cluster.push({ row, lane, lanes: 1 });
  }
  flush();
  return placed;
}

export function AgendaToolbar({ view, date, today }: { view: AgendaViewMode; date: string; today: string }) {
  const { t, intl } = useI18n();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [pending, startTransition] = useTransition();

  const dayMode = view === "giorno" || isMobile;
  const go = (params: { vista?: AgendaViewMode; data?: string }) =>
    startTransition(() => {
      const query = new URLSearchParams({ vista: params.vista ?? view, data: params.data ?? date });
      router.push(`/admin/appuntamenti?${query}`);
    });

  const weekStart = startOfWeek(date);
  const weekEnd = addDays(weekStart, 6);
  const label = dayMode
    ? formatDate(date, intl, { weekday: "long", day: "numeric", month: "long" })
    : `${formatDate(weekStart, intl, weekStart.slice(0, 7) === weekEnd.slice(0, 7) ? { day: "numeric" } : { day: "numeric", month: "short" })} - ${formatDate(weekEnd, intl, { day: "numeric", month: "long", year: "numeric" })}`;

  const views: { id: AgendaViewMode; label: string; className?: string }[] = [
    { id: "settimana", label: t.appointments.viewWeek, className: "hidden md:inline-flex" },
    { id: "giorno", label: t.appointments.viewDay },
    { id: "elenco", label: t.appointments.viewList },
  ];
  const activeView = view === "settimana" && isMobile ? "giorno" : view;

  return (
    <div
      className={cn(
        "mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 transition-opacity",
        pending && "opacity-60",
      )}
    >
      {view !== "elenco" && (
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon"
            aria-label={t.common.previous}
            onClick={() => go({ data: addDays(date, dayMode ? -1 : -7) })}
          >
            <CaretLeftIcon />
          </Button>
          <Button variant="outline" onClick={() => go({ data: today })}>
            {t.common.today}
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={t.common.next}
            onClick={() => go({ data: addDays(date, dayMode ? 1 : 7) })}
          >
            <CaretRightIcon />
          </Button>
        </div>
      )}
      {view !== "elenco" && (
        <p className="order-last min-w-0 basis-full truncate text-base font-medium first-letter:uppercase sm:order-none sm:flex-1 sm:basis-auto">
          {label}
        </p>
      )}

      <div role="tablist" className="ml-auto inline-flex rounded-lg bg-foreground/[0.07] p-[3px]">
        {views.map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={activeView === item.id}
            onClick={() => go({ vista: item.id })}
            className={cn(
              "inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-sm",
              item.className,
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AgendaGrid({
  view,
  date,
  today,
  nowMinutes,
  hours,
  slotInterval,
  appointments,
}: {
  view: "settimana" | "giorno";
  date: string;
  today: string;
  nowMinutes: number;
  hours: DayHours[];
  slotInterval: number;
  appointments: AppointmentRow[];
}) {
  const { t, intl } = useI18n();
  const isMobile = useIsMobile();
  const { openNew, openDetail } = useAppointmentUI();

  const weekStart = startOfWeek(date);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const byDay = (day: string) => appointments.filter((a) => a.date === day);

  // The week shows working days plus any closed day that still has something booked.
  const days =
    view === "giorno" || isMobile
      ? [date]
      : weekDays.filter((day) => hours[weekdayIndex(day)].open || byDay(day).length > 0);

  const visible = appointments.filter((a) => days.includes(a.date));
  const openDays = hours.filter((d) => d.open);
  const earliest = Math.min(...openDays.map((d) => d.from), ...visible.map((a) => a.startMin), 9 * 60);
  const latest = Math.max(...openDays.map((d) => d.to), ...visible.map((a) => a.endMin), 18 * 60);
  const startHour = Math.floor(earliest / 60);
  const endHour = Math.ceil(latest / 60);
  const height = (endHour - startHour) * HOUR_PX;
  const top = (minutes: number) => ((minutes - startHour * 60) / 60) * HOUR_PX;

  const onColumnClick = (day: string) => (event: MouseEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const offset = event.clientY - event.currentTarget.getBoundingClientRect().top;
    const minutes = startHour * 60 + (offset / HOUR_PX) * 60;
    openNew({ date: day, startMin: Math.floor(minutes / slotInterval) * slotInterval });
  };

  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="grid" style={{ gridTemplateColumns: `3.25rem repeat(${days.length}, minmax(0, 1fr))` }}>
        <div className="border-b" />
        {days.map((day) => {
          const isToday = day === today;
          return (
            <div key={day} className="border-b border-l px-2 py-2.5 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase">
                {formatDate(day, intl, { weekday: days.length > 1 ? "short" : "long" })}
              </p>
              <p
                className={cn(
                  "mx-auto mt-1 flex size-8 items-center justify-center rounded-full text-base font-semibold tabular-nums",
                  isToday && "bg-primary text-primary-foreground",
                )}
              >
                {Number(day.slice(8))}
              </p>
            </div>
          );
        })}

        <div className="relative" style={{ height }}>
          {Array.from({ length: endHour - startHour }, (_, i) => (
            <span
              key={i}
              className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
              style={{ top: i * HOUR_PX }}
            >
              {i > 0 && formatMinutes((startHour + i) * 60)}
            </span>
          ))}
        </div>

        {days.map((day) => {
          const dayHours = hours[weekdayIndex(day)];
          const blocks = layout(byDay(day));
          return (
            <div
              key={day}
              onClick={onColumnClick(day)}
              className="relative cursor-cell border-l"
              style={{
                height,
                backgroundImage:
                  "linear-gradient(to bottom, var(--border) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, var(--border) 45%, transparent) 1px, transparent 1px)",
                backgroundSize: `100% ${HOUR_PX}px, 100% ${HOUR_PX / 2}px`,
              }}
            >
              {dayHours.open ? (
                <>
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 bg-muted/70"
                    style={{ height: Math.max(0, top(dayHours.from)) }}
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-muted/70"
                    style={{ top: Math.min(height, top(dayHours.to)) }}
                  />
                </>
              ) : (
                <div className="pointer-events-none absolute inset-0 flex items-start justify-center bg-muted/70 pt-4">
                  <span className="text-xs font-medium text-muted-foreground">{t.appointments.closed}</span>
                </div>
              )}

              {day === today && nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60 && (
                <div
                  className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                  style={{ top: top(nowMinutes) }}
                >
                  <span className="-ml-1 size-2 rounded-full bg-destructive" />
                  <span className="h-px flex-1 bg-destructive" />
                </div>
              )}

              {blocks.map(({ row, lane, lanes }) => {
                const blockHeight = Math.max(((row.endMin - row.startMin) / 60) * HOUR_PX - 2, 22);
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => openDetail(row.id)}
                    style={{
                      top: top(row.startMin) + 1,
                      height: blockHeight,
                      left: `calc(${(lane / lanes) * 100}% + 2px)`,
                      width: `calc(${100 / lanes}% - 4px)`,
                    }}
                    className={cn(
                      "absolute overflow-hidden rounded-md border-l-[3px] px-2 py-1 text-left text-xs leading-tight transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      statusBlock[row.status],
                    )}
                  >
                    <span className="block truncate font-semibold">
                      <span className="tabular-nums">{formatMinutes(row.startMin)}</span> {row.client.name}
                    </span>
                    {blockHeight >= 40 && (
                      <span className="block truncate opacity-80">{row.serviceName}</span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
