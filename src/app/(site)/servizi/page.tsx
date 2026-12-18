import { ArrowRightIcon, ClockIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { WhatsAppCta } from "@/components/site/whatsapp-cta";
import { whatsappUrl } from "@/lib/phone";
import { SERVICES_INTRO } from "@/lib/site";
import { formatServiceDuration, formatPrice } from "@/lib/time";
import { getCatalog, getSettings } from "@/server/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/servizi" },
  title: "Servizi",
  description:
    "Balayage, gloss, color contouring, taglio, piega e trattamenti per cute e capelli. Scopri i servizi di Cinderella's Hair Salon a Brescia e scrivici su WhatsApp.",
};

export default async function ServicesPage() {
  const [catalog, { contact }] = await Promise.all([getCatalog(), getSettings()]);

  return (
    // Solid sheet: on a page that is mostly reading, the column lines must not run through the text.
    <div className="bg-paper">
      <PageIntro
        eyebrow="Cinderella’s Hair Salon"
        title={["I nostri", { em: "servizi" }]}
        lead={SERVICES_INTRO}
      />

      <nav aria-label="Categorie" className="shell flex flex-wrap gap-3 pb-14 lg:pb-20">
        {catalog.map((category) => (
          <a
            key={category.id}
            href={`#${category.slug}`}
            className="inline-flex h-12 items-center rounded-full border border-ink/25 px-6 text-[0.8rem] font-medium tracking-[0.14em] text-ink uppercase transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper"
          >
            {category.name}
          </a>
        ))}
      </nav>

      {catalog.map((category, index) => (
        <section key={category.id} id={category.slug} className="shell scroll-mt-24">
          <div className="border-t border-line py-20 lg:py-32">
            <div className="mx-auto max-w-2xl text-center">
              {/* The first heading is on screen at load on phones, so it must not wait for the reveal script. */}
              <h2 className="display-lg italic" data-reveal={index > 0 ? true : undefined}>
                {category.name}
              </h2>
              <p
                className="lead mt-6"
                data-reveal={index > 0 ? true : undefined}
                style={{ "--i": 1 } as React.CSSProperties}
              >
                {category.description}
              </p>
            </div>

            <ul className="mx-auto mt-16 grid max-w-6xl gap-x-16 gap-y-20 md:grid-cols-2 lg:mt-24 lg:gap-x-24 lg:gap-y-24">
              {category.services.map((service, i) => (
                <li
                  key={service.id}
                  data-reveal
                  style={{ "--i": i % 2 } as React.CSSProperties}
                  className="flex flex-col items-center text-center"
                >
                  <h3 className="font-display text-[clamp(1.85rem,1.4rem+1.5vw,2.6rem)] leading-[1.14] tracking-[0.035em] uppercase">
                    {service.name}
                  </h3>
                  <p className="mt-5 max-w-[30rem] text-[clamp(1.125rem,1.05rem+0.3vw,1.25rem)] leading-[1.7] text-stone">
                    {service.description}
                  </p>
                  <p className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[1.0625rem] text-ink tabular-nums">
                    <span className="inline-flex items-center gap-2">
                      <ClockIcon size={18} className="text-bronze" aria-hidden />
                      {formatServiceDuration(service)}
                    </span>
                    {service.priceCents !== null && (
                      <>
                        <span aria-hidden className="h-4 w-px bg-ink/25" />
                        <span>
                          {service.priceFrom && "da "}
                          {formatPrice(service.priceCents)}
                        </span>
                      </>
                    )}
                  </p>
                  {contact.phone && (
                    <a
                      href={whatsappUrl(
                        contact.phone,
                        `Buongiorno, mi interessa il servizio “${service.name}”. Quando avete disponibilità?`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Chiedi su WhatsApp la disponibilità per ${service.name}`}
                      className="group mt-6 inline-flex h-12 items-center gap-2.5 rounded-full border border-ink/25 px-6 text-[0.78rem] font-medium tracking-[0.16em] text-ink uppercase transition-[background-color,border-color,color,transform] duration-500 ease-soft hover:border-ink hover:bg-ink hover:text-paper active:scale-[0.98]"
                    >
                      Chiedi su WhatsApp
                      <ArrowRightIcon
                        size={15}
                        className="transition-transform duration-500 ease-soft group-hover:translate-x-1"
                        aria-hidden
                      />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <div className="shell">
        <div className="border-t border-line" />
      </div>
      <WhatsAppCta />
    </div>
  );
}
