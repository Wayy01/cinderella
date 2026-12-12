import { Suspense } from "react";
import { AppShell } from "@/components/admin/app-shell";
import { AppointmentUIProvider } from "@/components/admin/appointment-ui";
import { I18nProvider } from "@/components/admin/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getAdminContext } from "@/server/admin-context";
import { getAdminCatalog } from "@/server/admin-data";

async function Panel({ children }: { children: React.ReactNode }) {
  const [{ session, locale, t }, catalog] = await Promise.all([getAdminContext(), getAdminCatalog()]);

  return (
    <div lang={locale}>
      <I18nProvider locale={locale} dict={t}>
        <TooltipProvider>
          <AppointmentUIProvider catalog={catalog}>
            <AppShell userName={session.name}>{children}</AppShell>
          </AppointmentUIProvider>
        </TooltipProvider>
      </I18nProvider>
    </div>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}
