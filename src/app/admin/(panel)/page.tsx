import Link from "next/link";
import { AppointmentList } from "@/components/admin/appointment-list";
import { PageHeader } from "@/components/admin/page-header";
import { TrendChart } from "@/components/admin/trend-chart";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatMinutes } from "@/lib/time";
import { getAdminContext } from "@/server/admin-context";
import { getOverview } from "@/server/admin-data";

function Kpi({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <Card size="sm">
      <CardContent>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

export default async function OverviewPage() {
  const { session, t, intl } = await getAdminContext();
  const data = await getOverview();
  const o = t.overview;

  const hour = Math.floor(data.now.minutes / 60);
  const greeting = hour < 13 ? o.morning : hour < 18 ? o.afternoon : o.evening;
  const next = data.today.find((a) => a.startMin >= data.now.minutes && a.status !== "completed");

  return (
    <>
      <PageHeader
        title={`${greeting}, ${session.name}`}
        description={formatDate(data.now.date, intl, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi
          label={o.kpiToday}
          value={data.today.length}
          hint={next ? `${o.kpiTodayNext} ${formatMinutes(next.startMin)}` : o.kpiTodayHint}
        />
        <Kpi label={o.kpiWeek} value={data.weekCount} hint={o.kpiWeekHint} />
        <Kpi label={o.kpiPending} value={data.pending.length} hint={o.kpiPendingHint} />
        <Kpi label={o.kpiNewClients} value={data.newClients} hint={o.kpiNewClientsHint} />
      </div>

      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
        <Card className="gap-0 pb-0 lg:col-span-2">
          <CardHeader className="border-b pb-4">
            <CardTitle>{o.todayTitle}</CardTitle>
            <CardAction>
              <Link
                href="/admin/appuntamenti?vista=giorno"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                {o.viewAll}
              </Link>
            </CardAction>
          </CardHeader>
          <AppointmentList rows={data.today} empty={o.todayEmpty} />
        </Card>

        <Card className="gap-0 pb-0">
          <CardHeader className="border-b pb-4">
            <CardTitle>{data.pending.length > 0 ? o.pendingTitle : o.upcomingTitle}</CardTitle>
          </CardHeader>
          {data.pending.length > 0 ? (
            <AppointmentList rows={data.pending} empty={o.pendingEmpty} showDate />
          ) : (
            <AppointmentList rows={data.upcoming} empty={o.upcomingEmpty} showDate />
          )}
        </Card>
      </div>

      <Card className="mt-4 lg:mt-6">
        <CardHeader>
          <CardTitle>{o.trendTitle}</CardTitle>
          <CardDescription>{o.trendHint}</CardDescription>
        </CardHeader>
        <CardContent>
          <TrendChart data={data.trend} />
        </CardContent>
      </Card>
    </>
  );
}
