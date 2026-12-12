import { PlusIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { ClientDialog } from "@/components/admin/client-dialog";
import { Pagination, SearchInput } from "@/components/admin/list-controls";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPhone } from "@/lib/phone";
import { formatDate } from "@/lib/time";
import { getAdminContext } from "@/server/admin-context";
import { listClients, PAGE_SIZE } from "@/server/admin-data";

export const metadata = { title: "Clienti" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function ClientsPage({ searchParams }: PageProps<"/admin/clienti">) {
  const [{ t, intl }, query] = await Promise.all([getAdminContext(), searchParams]);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(one(query.pagina))) || 1));
  const q = one(query.q);
  const { rows, total } = await listClients({ q, page });
  const shortDate = (date: string | null) =>
    date ? formatDate(date, intl, { day: "numeric", month: "short", year: "numeric" }) : t.common.never;

  return (
    <>
      <PageHeader title={t.nav.clients} description={`${total}`}>
        <ClientDialog>
          <Button variant="outline">
            <PlusIcon data-icon="inline-start" weight="bold" />
            {t.clients.new}
          </Button>
        </ClientDialog>
      </PageHeader>

      <SearchInput placeholder={t.clients.searchPlaceholder} className="mb-4 max-w-md" />

      <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        {rows.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm font-medium">{t.clients.empty}</p>
            {!q && <p className="mt-1 text-sm text-muted-foreground">{t.clients.emptyHint}</p>}
          </div>
        ) : (
          <>
            <ul className="divide-y md:hidden">
              {rows.map((client) => (
                <li key={client.id}>
                  <Link
                    href={`/admin/clienti/${client.id}`}
                    className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted/60"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{client.name}</span>
                      <span className="block text-sm text-muted-foreground tabular-nums">
                        {formatPhone(client.phone)}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-xs text-muted-foreground">
                      <span className="block text-sm font-medium text-foreground tabular-nums">
                        {client.total}
                      </span>
                      {t.clients.appointments.toLowerCase()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <Table className="hidden md:table">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4">{t.common.name}</TableHead>
                  <TableHead>{t.common.phone}</TableHead>
                  <TableHead className="text-right">{t.clients.appointments}</TableHead>
                  <TableHead>{t.clients.lastVisit}</TableHead>
                  <TableHead className="pr-4">{t.clients.nextVisit}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell className="py-3 pl-4">
                      <Link
                        href={`/admin/clienti/${client.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {client.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {formatPhone(client.phone)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{client.total}</TableCell>
                    <TableCell className="text-muted-foreground">{shortDate(client.lastVisit)}</TableCell>
                    <TableCell className="pr-4">
                      {client.nextVisit ? (
                        shortDate(client.nextVisit)
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </div>

      <Pagination page={page} total={total} pageSize={PAGE_SIZE} />
    </>
  );
}
