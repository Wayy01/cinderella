import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { weekRows } from "@/lib/hours";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import { mapsUrl } from "@/lib/settings";
import { getSettings } from "@/server/catalog";

/** Address, contacts and weekly hours, read from the settings managed in the dashboard. */
export async function VisitInfo({ title = "Vieni a trovarci" }: { title?: string }) {
  const { contact, hours } = await getSettings();

  return (
    <section className="shell grid gap-14 pt-24 lg:grid-cols-12 lg:gap-0 lg:pt-40">
      <h2 className="display-lg lg:col-span-6" data-reveal>
        {title}
      </h2>

      <div
        className="lg:col-span-3 lg:col-start-7 lg:pr-8"
        data-reveal
        style={{ "--i": 1 } as React.CSSProperties}
      >
        <h3 className="eyebrow !font-sans">Indirizzo</h3>
        <address className="prose-body mt-5 not-italic">
          {contact.street}
          <br />
          {contact.zip} {contact.city} ({contact.province})
        </address>
        <a
          href={mapsUrl(contact)}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-ink"
        >
          <span className="link-line">Indicazioni stradali</span>
          <ArrowUpRightIcon size={15} aria-hidden />
        </a>

        <div className="prose-body mt-8 flex flex-col items-start gap-1.5">
          {contact.phone && (
            <>
              <a href={`tel:${contact.phone}`} className="link-grow">
                {formatPhone(contact.phone)}
              </a>
              <a href={whatsappUrl(contact.phone)} target="_blank" rel="noreferrer" className="link-grow">
                WhatsApp
              </a>
            </>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="link-grow break-all">
              {contact.email}
            </a>
          )}
        </div>
      </div>

      <div className="lg:col-span-3 lg:col-start-10" data-reveal style={{ "--i": 2 } as React.CSSProperties}>
        <h3 className="eyebrow !font-sans">Orari</h3>
        <dl className="prose-body mt-5 grid max-w-[18rem] grid-cols-[1fr_auto] gap-x-6 gap-y-1.5">
          {weekRows(hours).map((row) => (
            <div key={row.day} className="contents">
              <dt>{row.day}</dt>
              <dd className={`tabular-nums ${row.open ? "text-ink" : ""}`}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
