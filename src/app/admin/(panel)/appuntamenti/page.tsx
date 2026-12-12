import { AgendaGrid, AgendaToolbar, type AgendaViewMode } from "@/components/admin/agenda";
import { AppointmentsTable } from "@/components/admin/appointments-table";
import { FilterSelect, Pagination, SearchInput } from "@/components/admin/list-controls";
import { STATUSES } from "@/components/admin/status";
import type { AppointmentStatus } from "@/db/schema";
import { addDays, isIsoDate, salonNow, startOfWeek } from "@/lib/time";
import { getAdminContext } from "@/server/admin-context";
import {
  getAppointmentsBetween,
  listAppointments,
  PAGE_SIZE,
  type AppointmentScope,
} from "@/server/admin-data";
import { getSettings } from "@/server/catalog";

export const metadata = { title: "Appuntamenti" };

const VIEWS: AgendaViewMode[] = ["settimana", "giorno", "elenco"];
const SCOPES: AppointmentScope[] = ["upcoming", "past", "all"];

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function AppointmentsPage({ searchParams }: PageProps<"/admin/appuntamenti">) {
  const [{ t }, query, settings] = await Promise.all([getAdminContext(), searchParams, getSettings()]);
  const now = salonNow();

  const view = VIEWS.find((v) => v === one(query.vista)) ?? "settimana";
  const requested = one(query.data);
  const date = requested && isIsoDate(requested) ? requested : now.date;

  if (view !== "elenco") {
    const weekStart = startOfWeek(date);
    const appointments = await getAppointmentsBetween(weekStart, addDays(weekStart, 6));
    return (
      <>
        <AgendaToolbar view={view} date={date} today={now.date} />
        <AgendaGrid
          view={view}
          date={date}
          today={now.date}
          nowMinutes={now.minutes}
          hours={settings.hours}
          slotInterval={settings.booking.slotInterval}
          appointments={appointments}
        />
      </>
    );
  }

  const scope = SCOPES.find((s) => s === one(query.periodo)) ?? "upcoming";
  const status = STATUSES.find((s) => s === one(query.stato)) as AppointmentStatus | undefined;
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(one(query.pagina))) || 1));
  const { rows, total } = await listAppointments({ scope, status, q: one(query.q), page });

  return (
    <>
      <AgendaToolbar view={view} date={date} today={now.date} />
      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <SearchInput placeholder={t.appointments.searchPlaceholder} />
        <FilterSelect
          name="periodo"
          label={t.appointments.when}
          value={scope}
          className="w-full sm:w-44"
          options={[
            { value: "upcoming", label: t.appointments.scopeUpcoming },
            { value: "past", label: t.appointments.scopePast },
            { value: "all", label: t.appointments.scopeAll },
          ]}
        />
        <FilterSelect
          name="stato"
          label={t.common.status}
          value={status ?? "all"}
          className="w-full sm:w-48"
          options={[
            { value: "all", label: t.appointments.allStatuses },
            ...STATUSES.map((s) => ({ value: s, label: t.status[s] })),
          ]}
        />
      </div>
      <AppointmentsTable rows={rows} />
      <Pagination page={page} total={total} pageSize={PAGE_SIZE} />
    </>
  );
}
