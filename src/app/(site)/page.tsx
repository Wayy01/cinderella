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
import shelves from "@/assets/salon/shelves.jpg";
import towels from "@/assets/salon/towels.jpg";
import washChairs from "@/assets/salon/wash-chairs.jpg";
import washStation from "@/assets/salon/wash-station.jpg";
import { BookingCta } from "@/components/site/booking-cta";
import { ButtonLink, TextLink } from "@/components/site/button-link";
import { Gallery } from "@/components/site/gallery";
import { HeroFilm } from "@/components/site/hero-film";
import { ServiceIndex } from "@/components/site/service-index";
import { SplitWords } from "@/components/site/split-words";
import { VisitInfo } from "@/components/site/visit-info";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { formatMinutes } from "@/lib/time";
import { getCatalog, getSettings } from "@/server/catalog";

const CATEGORY_IMAGES = {
  colore: {
    image: counter,
    alt: "Il bancone in rovere e la zona colore del salone",
  },
  "taglio-e-piega": {
    image: overview,
    alt: "La postazione di taglio con lo specchio e le tende di lino",
  },
  trattamenti: {
    image: washChairs,
    alt: "Le poltrone lavatesta in pelle verde",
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
    description: "Salone di bellezza a Brescia: colore, taglio, piega e trattamenti per cute e capelli.",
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
    potentialAction: {
      "@type": "ReserveAction",
      target: `${SITE_URL}/prenota`,
      name: "Prenota un appuntamento",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* One sentence in three layouts: stacked on phones, beside the film on tablets, and from
          xl split to either side of it, so the film is what the headline is read across. */}
      <section className="shell pt-28 pb-16 md:flex md:min-h-[100dvh] md:items-center md:pt-24 md:pb-14">
        <div className="hero w-full md:grid md:grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[1fr_auto_auto_auto_1fr] md:gap-x-12 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:grid-rows-[auto_auto_minmax(2rem,1fr)_auto] xl:gap-x-(--film-gap)">
          <p className="eyebrow animate-fade md:col-start-1 md:row-start-2 xl:row-start-1">
            Salone di bellezza a Brescia
          </p>
          <h1 className="hero-title display-xl mt-6 md:col-start-1 md:row-start-3 xl:col-span-full xl:row-span-full xl:mt-0 xl:grid xl:grid-cols-subgrid xl:grid-rows-subgrid">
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

          <HeroFilm className="mx-auto mt-12 w-full max-w-[26rem] md:col-start-2 md:row-span-full md:mx-0 md:mt-0 md:w-(--film-w) md:max-w-none md:self-center" />

          <div className="mt-11 md:col-start-1 md:row-start-4 md:mt-7 xl:mt-0">
            <p className="lead max-w-[33rem] animate-fade [animation-delay:650ms]">
              Un rifugio di calma dove colore, taglio e cura della cute seguono il ritmo lento
              dell&apos;ascolto.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5 animate-fade [animation-delay:800ms]">
              <ButtonLink href="/prenota">Prenota un appuntamento</ButtonLink>
              <TextLink href="/servizi">Scopri i servizi</TextLink>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-24 lg:py-40">
        <h2 className="display-lg max-w-[20ch]" data-reveal="words">
          <SplitWords parts={["Appena varchi la soglia, lasci fuori", { em: "la fretta e il rumore." }]} />
        </h2>

        <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-0">
          <div className="lg:col-span-5">
            <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={curtainChair}
                alt="Tende di lino e porte in rovere accanto a una poltrona da taglio"
                fill
                sizes="(min-width: 1024px) 36vw, 92vw"
                className="drift object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-7 lg:pt-20">
            <div className="prose-body max-w-[34rem] space-y-6" data-reveal>
              <p>
                Il nostro salone è un rifugio accogliente dove ti accompagniamo in ogni gesto, regalando a te
                e ai tuoi capelli un momento di vera tranquillità.
              </p>
              <p>
                Non ci fermiamo all&apos;armonia della piega o del colore: ci prendiamo cura in profondità
                della salute di cute e capelli, con gesti lenti, ascolto e trattamenti mirati.
              </p>
            </div>
            <div className="mt-9" data-reveal>
              <TextLink href="/il-salone">Scopri il salone</TextLink>
            </div>
            <div
              data-reveal="image"
              className="relative mt-16 ml-auto aspect-[3/4] w-3/5 overflow-hidden lg:mt-24"
            >
              <Image
                src={niche}
                alt="Una nicchia ad arco illuminata, con una piccola scultura"
                fill
                sizes="(min-width: 1024px) 22vw, 55vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="shell pb-24 lg:pb-40">
        <h2 className="display-lg mb-12 lg:mb-20" data-reveal>
          I nostri servizi
        </h2>
        <ServiceIndex
          items={catalog.map((category) => ({
            slug: category.slug,
            name: category.name,
            description: category.description,
            ...(CATEGORY_IMAGES[category.slug as keyof typeof CATEGORY_IMAGES] ?? FALLBACK_IMAGE),
          }))}
        />
      </section>

      <Gallery
        title="Dentro il salone"
        items={[
          {
            image: nicheWide,
            alt: "La parete curva con le tende e una nicchia ad arco",
            shape: "tall",
          },
          {
            image: overview,
            alt: "Vista d'insieme del salone con la postazione centrale",
            shape: "wide",
          },
          {
            image: towels,
            alt: "Asciugamani ricamati con il logo Cinderella's",
            shape: "tall",
          },
          {
            image: shelves,
            alt: "Mensole illuminate con i prodotti e il lavabo",
            shape: "wide",
          },
          {
            image: deskDetail,
            alt: "Un dettaglio del bancone con il fermacarte Cinderella's",
            shape: "tall",
          },
          {
            image: cards,
            alt: "I biglietti da visita in una teca di vetro e ottone",
            shape: "tall",
          },
        ]}
      />

      <section className="mt-24 bg-sand lg:mt-40">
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

      <VisitInfo />
      <BookingCta />
    </>
  );
}
