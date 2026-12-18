import type { Metadata } from "next";
import Image from "next/image";
import bags from "@/assets/salon/bags.jpg";
import bottles from "@/assets/salon/bottles.jpg";
import cards from "@/assets/salon/cards.jpg";
import counter from "@/assets/salon/counter.jpg";
import curtainChair from "@/assets/salon/curtain-chair.jpg";
import deskDetail from "@/assets/salon/desk-detail.jpg";
import niche from "@/assets/salon/niche.jpg";
import nicheWide from "@/assets/salon/niche-wide.jpg";
import overview from "@/assets/salon/overview.jpg";
import passage from "@/assets/salon/passage.jpg";
import serviceColore from "@/assets/salon/service-colore.jpg";
import servicePiega from "@/assets/salon/service-piega.jpg";
import serviceTrattamenti from "@/assets/salon/service-trattamenti.jpg";
import shelves from "@/assets/salon/shelves.jpg";
import storefront from "@/assets/salon/storefront.jpg";
import towels from "@/assets/salon/towels.jpg";
import washChairs from "@/assets/salon/wash-chairs.jpg";
import washStation from "@/assets/salon/wash-station.jpg";
import { ButtonLink, TextLink } from "@/components/site/button-link";
import { Gallery } from "@/components/site/gallery";
import { HeroFilm } from "@/components/site/hero-film";
import { ServiceIndex } from "@/components/site/service-index";
import { SplitWords } from "@/components/site/split-words";
import { WhatsAppCta } from "@/components/site/whatsapp-cta";
import { whatsappUrl } from "@/lib/phone";
import { SERVICES_INTRO, SITE_NAME, SITE_URL } from "@/lib/site";
import { formatMinutes } from "@/lib/time";
import { getCatalog, getSettings } from "@/server/catalog";

const CATEGORY_IMAGES = {
  colore: {
    image: serviceColore,
    alt: "Capelli mossi con un balayage miele, visti di spalle",
  },
  "taglio-e-piega": {
    image: servicePiega,
    alt: "Una piega a onde morbide su capelli castani con riflessi caramello",
  },
  trattamenti: {
    image: serviceTrattamenti,
    alt: "Un siero e uno scrub Philip Martin's accanto a un asciugamano ricamato Cinderella's",
  },
};
const FALLBACK_IMAGE = {
  image: shelves,
  alt: "Le mensole illuminate con i prodotti per capelli",
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const SCHEMA_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default async function HomePage() {
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  const { contact, hours } = settings;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": `${SITE_URL}/#salone`,
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}${washStation.src}`,
    description: "Hair Salon a Brescia: colore, taglio, piega e trattamenti per cute e capelli.",
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.street,
      postalCode: contact.zip,
      addressLocality: contact.city,
      addressRegion: contact.province,
      addressCountry: "IT",
    },
    ...(contact.phone && { telephone: contact.phone }),
    ...(contact.email && { email: contact.email }),
    openingHoursSpecification: hours.flatMap((d, i) =>
      d.open
        ? [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: SCHEMA_DAYS[i],
              opens: formatMinutes(d.from),
              closes: formatMinutes(d.to),
            },
          ]
        : [],
    ),
    sameAs: [`https://www.instagram.com/${contact.instagram}`],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* On phones the film carries the opening alone and the headline stays for screen readers.
          Beside the film on tablets, and from xl split to either side of it. */}
      <section className="shell pt-28 pb-16 md:flex md:min-h-[100dvh] md:items-center md:pt-24 md:pb-14">
        <div className="hero w-full md:grid md:grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[1fr_auto_auto_auto_1fr] md:gap-x-12 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:grid-rows-[auto_auto_minmax(2rem,1fr)_auto] xl:gap-x-(--film-gap)">
          <p className="eyebrow animate-fade md:col-start-1 md:row-start-2 xl:row-start-1">
            Hair Salon a Brescia
          </p>
          <h1 className="hero-title display-xl max-md:sr-only md:col-start-1 md:mt-6 md:row-start-3 xl:col-span-full xl:row-span-full xl:mt-0 xl:grid xl:grid-cols-subgrid xl:grid-rows-subgrid">
            <span className="xl:row-start-2 xl:mt-6">
              <span className="xl:block xl:whitespace-nowrap">
                <SplitWords load parts={["La bellezza"]} />
              </span>
              <span className="xl:block xl:whitespace-nowrap">
                <SplitWords load start={2} parts={["inizia"]} />
              </span>
            </span>
            <span className="xl:col-start-3 xl:row-span-full xl:self-center">
              <span className="xl:block xl:whitespace-nowrap">
                <SplitWords load start={3} parts={["da ciò che"]} />
              </span>
              <span className="xl:block xl:whitespace-nowrap">
                <SplitWords load start={6} parts={[{ em: "sentiamo." }]} />
              </span>
            </span>
          </h1>

          <HeroFilm className="mx-auto mt-8 w-full max-w-[26rem] md:col-start-2 md:row-span-full md:mx-0 md:mt-0 md:w-(--film-w) md:max-w-none md:self-center" />

          <div className="mt-11 md:col-start-1 md:row-start-4 md:mt-7 xl:mt-0">
            <p className="lead max-w-[33rem] animate-fade [animation-delay:650ms]">
              Un rifugio di calma dove luce, forma e benessere seguono il ritmo lento
              dell&apos;ascolto.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5 animate-fade [animation-delay:800ms]">
              {contact.phone && (
                <ButtonLink href={whatsappUrl(contact.phone)} target="_blank" rel="noreferrer">
                  Scrivici su WhatsApp
                </ButtonLink>
              )}
              <TextLink href="/servizi">Scopri i servizi</TextLink>
            </div>
          </div>
        </div>
      </section>

      <div className="pt-12 lg:pt-20">
        <Gallery
          title="Il salone"
          items={[
            {
              image: storefront,
              alt: "La vetrina e l'ingresso di Cinderella's incorniciati da una ghirlanda natalizia",
              shape: "tall",
            },
            {
              image: overview,
              alt: "Vista d'insieme del salone con la postazione centrale",
              shape: "wide",
            },
            {
              image: curtainChair,
              alt: "La poltrona da taglio accanto alla parete curva e alle tende di lino",
              shape: "tall",
            },
            {
              image: nicheWide,
              alt: "La luce filtra tra le tende di lino accanto alla vetrina",
              shape: "detail",
            },
            {
              image: washStation,
              alt: "I due lavatesta nella zona relax del salone",
              shape: "wide",
            },
            {
              image: towels,
              alt: "Asciugamani ricamati con il logo Cinderella's",
              shape: "tall",
            },
            {
              image: passage,
              alt: "Il passaggio in rovere accanto alla postazione di taglio",
              shape: "detail",
            },
            {
              image: counter,
              alt: "Il bancone in rovere e la lampada sospesa all'ingresso del salone",
              shape: "tall",
            },
            {
              image: deskDetail,
              alt: "La penna dorata sul bancone di Cinderella's",
              shape: "tall",
            },
            {
              image: washChairs,
              alt: "Le poltrone verdi della zona lavaggio",
              shape: "wide",
            },
            {
              image: niche,
              alt: "Una piccola scultura nella nicchia illuminata",
              shape: "detail",
            },
            {
              image: cards,
              alt: "I biglietti da visita in una teca di vetro e ottone",
              shape: "tall",
            },
          ]}
        />
        <div className="shell grid gap-6 pt-12 pb-24 lg:grid-cols-12 lg:gap-0 lg:pt-20 lg:pb-40">
          <div className="prose-body space-y-6 lg:col-span-5 lg:col-start-2" data-reveal>
            <p>
              Il nostro salone è uno spazio accogliente dove ti accompagniamo a 360 gradi,
              regalando a te e ai tuoi capelli un momento di vera quiete.
            </p>
            <p>
              Non ci fermiamo solo alla bellezza e all’armonia della piega o del colore:
              ci prendiamo cura in profondità della salute di cute e capelli.
            </p>
          </div>
          <div className="prose-body space-y-6 lg:col-span-5 lg:col-start-8" data-reveal>
            <p>
              Al nostro fianco abbiamo l’eccellenza Made in Italy di Philip Martin’s, con
              formulazioni naturali e profumazioni avvolgenti che rispettano la pelle e
              restituiscono luce, morbidezza e vitalità.
            </p>
            <p>Un momento tutto per te, fatto di relax, cura e semplicità.</p>
            <TextLink href="/il-salone">Scopri il salone</TextLink>
          </div>
        </div>
      </div>

      <section className="shell pb-24 lg:pb-40">
        <h2 className="eyebrow mb-8 font-sans lg:mb-10" data-reveal>
          I nostri servizi
        </h2>
        <p className="lead mb-12 max-w-2xl lg:mb-16" data-reveal>
          {SERVICES_INTRO}
        </p>
        <ServiceIndex
          items={catalog.map((category) => ({
            slug: category.slug,
            name: category.name,
            description: category.description,
            ...(CATEGORY_IMAGES[category.slug as keyof typeof CATEGORY_IMAGES] ?? FALLBACK_IMAGE),
          }))}
        />
      </section>

      <section className="bg-sand">
        <div className="shell grid gap-14 py-24 lg:grid-cols-12 lg:items-center lg:gap-0 lg:py-36">
          <div className="lg:col-span-5">
            <p className="eyebrow" data-reveal>
              Il nostro partner
            </p>
            <h2 className="display-lg mt-6" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
              L&apos;eccellenza <em>Made in Italy</em> di Philip Martin&apos;s
            </h2>
            <p
              className="prose-body mt-8 max-w-[32rem]"
              data-reveal
              style={{ "--i": 2 } as React.CSSProperties}
            >
              Formulazioni naturali e fragranze avvolgenti che rispettano la pelle e restituiscono luce,
              morbidezza e vitalità ai capelli.
            </p>
            <div className="mt-9" data-reveal style={{ "--i": 3 } as React.CSSProperties}>
              <TextLink href="/philip-martins">Conosci i prodotti</TextLink>
            </div>
          </div>

          <div className="grid grid-cols-2 items-start gap-4 lg:col-span-6 lg:col-start-7 lg:gap-6">
            <div data-reveal="image" className="relative aspect-[3/4] overflow-hidden">
              <Image
                src={bottles}
                alt="I flaconi Philip Martin's allineati sul bancone"
                fill
                sizes="(min-width: 1024px) 22vw, 45vw"
                className="object-cover"
              />
            </div>
            <div
              data-reveal="image"
              style={{ "--i": 1 } as React.CSSProperties}
              className="relative mt-16 aspect-[3/4] overflow-hidden lg:mt-28"
            >
              <Image
                src={bags}
                alt="Le shopper arancioni Philip Martin's sugli scaffali"
                fill
                sizes="(min-width: 1024px) 22vw, 45vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <WhatsAppCta />
    </>
  );
}
