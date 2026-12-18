import { PageHeader } from "@/components/admin/page-header";
import {
  AccountForm,
  AgendaSettingsForm,
  ClosuresForm,
  ContactForm,
  HoursForm,
  SettingsSection,
} from "@/components/admin/settings-forms";
import { getAdminContext } from "@/server/admin-context";
import { getClosures, getSettings } from "@/server/catalog";

export const metadata = { title: "Impostazioni" };

export default async function SettingsPage() {
  const [{ session, t }, settings, closures] = await Promise.all([
    getAdminContext(),
    getSettings(),
    getClosures(),
  ]);
  const s = t.settings;

  return (
    <>
      <PageHeader title={t.nav.settings} />
      <SettingsSection title={s.hoursTitle} hint={s.hoursHint}>
        <HoursForm initial={settings.hours} />
      </SettingsSection>
      <SettingsSection title={s.closuresTitle} hint={s.closuresHint}>
        <ClosuresForm closures={closures} />
      </SettingsSection>
      <SettingsSection title={s.agendaTitle} hint={s.agendaHint}>
        <AgendaSettingsForm initial={settings.booking} />
      </SettingsSection>
      <SettingsSection title={s.contactTitle} hint={s.contactHint}>
        <ContactForm initial={settings.contact} />
      </SettingsSection>
      <SettingsSection title={s.accountTitle} hint={s.accountHint}>
        <AccountForm name={session.name} />
      </SettingsSection>
    </>
  );
}
