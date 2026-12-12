import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Image from "next/image";
import storefront from "@/assets/salon/storefront.jpg";
import { ButtonLink } from "@/components/site/button-link";
import { MapFacade } from "@/components/site/map-facade";
import { PageIntro } from "@/components/site/page-intro";
import { weekRows } from "@/lib/hours";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import { mapsUrl } from "@/lib/settings";
import { getSettings } from "@/server/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/contatti" },
  title: "Contatti",
  description:
    "Cinderella's Beauty Salon è a Brescia, in Via Alessandro La Marmora 60. Orari di apertura, indicazioni e prenotazione online.",
};

export default async function ContactPage() {
  const { contact, hours } = await getSettings();
  const address = `${contact.street}, ${contact.zip} ${contact.city}`;

  return (
    <>
      <PageIntro
        eyebrow="Contatti"
        title={["Vieni a", { em: "trovarci" }]}
        lead={`Siamo a ${contact.city}, in ${contact.street}. Prenota online in qualsiasi momento oppure passa a trovarci in salone.`}
      />

      <section className="shell grid gap-14 pb-24 lg:grid-cols-12 lg:gap-0 lg:pb-32">
        <div className="lg:col-span-5">
          <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden">
            <Image
              src={storefront}
              alt="L'ingresso del salone con la vetrina e il logo Cinderella's"
              fill
              preload
              sizes="(min-width: 1024px) 36vw, 92vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="grid content-start gap-12 sm:grid-cols-2 lg:col-span-6 lg:col-start-7 lg:gap-x-10 lg:gap-y-14 lg:pt-6">
          <div data-reveal>
            <h2 className="eyebrow font-sans">Indirizzo</h2>
            <address className="font-display mt-5 text-[1.4rem] leading-snug text-balance not-italic">
              {contact.street}
              <br />
              {contact.zip} {contact.city} ({contact.province})
            </address>
            <a
              href={mapsUrl(contact)}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-ink"
            >
              <span className="link-line">Indicazioni stradali</span>
              <ArrowUpRightIcon size={15} aria-hidden />
            </a>
          </div>

          <div data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <h2 className="eyebrow font-sans">Orari</h2>
            <dl className="prose-body mt-5 grid max-w-[18rem] grid-cols-[1fr_auto] gap-x-6 gap-y-1.5">
              {weekRows(hours).map((row) => (
                <div key={row.day} className="contents">
                  <dt>{row.day}</dt>
                  <dd className={`tabular-nums ${row.open ? "text-ink" : ""}`}>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div data-reveal>
            <h2 className="eyebrow font-sans">Scrivici</h2>
            <ul className="prose-body mt-5 flex flex-col items-start gap-1.5">
              {contact.phone && (
                <>
                  <li>
                    <a href={`tel:${contact.phone}`} className="link-grow">
                      {formatPhone(contact.phone)}
                    </a>
                  </li>
                  <li>
                    <a
                      href={whatsappUrl(contact.phone)}
                      target="_blank"
                      rel="noreferrer"
                      className="link-grow"
                    >
                      WhatsApp
                    </a>
                  </li>
                </>
              )}
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className="link-grow break-all">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.instagram && (
                <li>
                  <a
                    href={`https://www.instagram.com/${contact.instagram}`}
                    target="_blank"
                    rel="noreferrer"
                    className="link-grow"
                  >
                    Instagram @{contact.instagram}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="sm:col-span-2" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <h2 className="eyebrow font-sans">Appuntamenti</h2>
            <p className="prose-body mt-5">Scegli servizio, giorno e orario in pochi passaggi.</p>
            <ButtonLink href="/prenota" className="mt-6">
              Prenota un appuntamento
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="shell pb-24 lg:pb-36" data-reveal>
        <MapFacade query={address} />
      </section>
    </>
  );
}
