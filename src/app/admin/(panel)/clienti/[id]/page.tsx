import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppointmentList } from "@/components/admin/appointment-list";
import { ClientActions, ClientNotes } from "@/components/admin/client-profile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPhone } from "@/lib/phone";
import { formatDate, formatPrice, salonNow } from "@/lib/time";
import { getAdminContext } from "@/server/admin-context";
import { getClientProfile } from "@/server/admin-data";

export const metadata = { title: "Cliente" };

export default async function ClientPage({ params }: PageProps<"/admin/clienti/[id]">) {
  const [{ t, intl }, { id }] = await Promise.all([getAdminContext(), params]);
  const profile = /^\d+$/.test(id) ? await getClientProfile(Number(id)) : null;
  if (!profile) notFound();

  const { client, history } = profile;
  const today = salonNow().date;
  const completed = history.filter((a) => a.status === "completed");
  const spent = completed.reduce((sum, a) => sum + (a.priceCents ?? 0), 0);
  const stats = [
    { label: t.clients.statVisits, value: String(completed.length) },
    {
      label: t.clients.statUpcoming,
      value: String(
        history.filter((a) => a.date >= today && (a.status === "pending" || a.status === "confirmed")).length,
      ),
    },
    { label: t.clients.statNoShow, value: String(history.filter((a) => a.status === "no_show").length) },
    { label: t.clients.statSpent, value: formatPrice(spent, intl) },
  ];

  return (
    <>
      <Link
        href="/admin/clienti"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t.nav.clients}
      </Link>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">{client.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="tabular-nums">{formatPhone(client.phone)}</span>
            {client.email && <span className="break-all"> / {client.email}</span>}
          </p>
          <p className="text-sm text-muted-foreground">
            {t.clients.since}{" "}
            {formatDate(client.createdAt.slice(0, 10), intl, {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ClientActions client={client} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} size="sm">
            <CardContent>
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
        <Card className="gap-0 pb-0 lg:col-span-2">
          <CardHeader className="border-b pb-4">
            <CardTitle>{t.clients.history}</CardTitle>
          </CardHeader>
          <AppointmentList rows={history} empty={t.clients.historyEmpty} showDate showClient={false} />
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>{t.common.notes}</CardTitle>
          </CardHeader>
          <CardContent>
            <ClientNotes clientId={client.id} initial={client.notes} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
