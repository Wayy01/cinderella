import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Monogram, Wordmark } from "@/components/brand/logo";
import { weekRows } from "@/lib/hours";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import { mapsUrl } from "@/lib/settings";
import { getSettings } from "@/server/catalog";

const NAV = [
  { href: "/il-salone", label: "Il Salone" },
  { href: "/servizi", label: "Servizi" },
  { href: "/philip-martins", label: "Philip Martin's" },
  { href: "/contatti", label: "Contatti" },
  { href: "/prenota", label: "Prenota" },
];

const heading = "font-sans text-[0.7rem] font-medium uppercase tracking-[0.26em] text-gold";

export async function SiteFooter() {
  const { contact, hours } = await getSettings();

  return (
    <footer className="relative z-10 bg-ink text-paper">
      <div className="shell pt-20 pb-10 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-4 lg:gap-0">
          <div className="lg:pr-10">
            <Monogram className="h-20 w-auto text-gold" />
            <p className="mt-8 max-w-[18rem] font-display text-2xl leading-snug italic">
              La bellezza inizia da ciò che sentiamo.
            </p>
          </div>

          <div className="lg:pr-10">
            <h2 className={heading}>Dove siamo</h2>
            <address className="mt-6 leading-relaxed font-light text-paper/80 not-italic">
              {contact.street}
              <br />
              {contact.zip} {contact.city} ({contact.province})
            </address>
            <a
              href={mapsUrl(contact)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-paper"
            >
              <span className="link-line">Indicazioni stradali</span>
              <ArrowUpRightIcon size={14} aria-hidden />
            </a>

            <div className="mt-8 flex flex-col items-start gap-2 font-light text-paper/80">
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

          <div className="lg:pr-10">
            <h2 className={heading}>Orari</h2>
            <dl className="mt-6 grid max-w-[17rem] grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 font-light text-paper/80">
              {weekRows(hours).map((row) => (
                <div key={row.day} className="contents">
                  <dt>{row.day}</dt>
                  <dd className={`tabular-nums ${row.open ? "" : "text-paper/65"}`}>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2 className={heading}>Esplora</h2>
            <ul className="mt-6 flex flex-col items-start gap-2 font-light text-paper/80">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-grow">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className={`${heading} mt-10`}>Seguici</h2>
            <ul className="mt-6 flex flex-col items-start gap-2 font-light text-paper/80">
              {contact.instagram && (
                <li>
                  <a
                    href={`https://www.instagram.com/${contact.instagram}`}
                    target="_blank"
                    rel="noreferrer"
                    className="link-grow"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {contact.tiktok && (
                <li>
                  <a
                    href={`https://www.tiktok.com/@${contact.tiktok}`}
                    target="_blank"
                    rel="noreferrer"
                    className="link-grow"
                  >
                    TikTok
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <Wordmark className="mt-20 h-auto w-full text-paper/90 lg:mt-28" />

        <div className="mt-10 flex flex-col gap-3 border-t border-paper/15 pt-6 text-xs leading-relaxed font-light text-paper/70 sm:flex-row sm:items-center sm:justify-between">
          <p>Cinderella&apos;s Beauty Salon di Silva Tafa. P.IVA 04816390985</p>
          <Link href="/privacy" className="link-grow self-start">
            Privacy e cookie
          </Link>
        </div>
      </div>
    </footer>
  );
}
