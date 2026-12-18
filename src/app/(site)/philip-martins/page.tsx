import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import pureEssentialOil from "@/assets/products/32-pure-essential-oil.jpg";
import babassuRinse from "@/assets/products/babassu-rinse.jpg";
import babassuWash from "@/assets/products/babassu-wash.jpg";
import colorRepair from "@/assets/products/color-repair.jpg";
import inAmberBodyLotion from "@/assets/products/in-amber-body-lotion.jpg";
import inAmberBodyShower from "@/assets/products/in-amber-body-shower.jpg";
import inAmberRinse from "@/assets/products/in-amber-rinse.jpg";
import inAmberWash from "@/assets/products/in-amber-wash.jpg";
import moringaRinse from "@/assets/products/moringa-rinse.jpg";
import moringaWash from "@/assets/products/moringa-wash.jpg";
import scalpScrub from "@/assets/products/scalp-scrub.jpg";
import bags from "@/assets/salon/bags.jpg";
import bottles from "@/assets/salon/bottles.jpg";
import inAmber from "@/assets/salon/in-amber.jpg";
import shelves from "@/assets/salon/shelves.jpg";
import { ButtonLink, TextLink } from "@/components/site/button-link";
import { PageIntro } from "@/components/site/page-intro";
import { WhatsAppCta } from "@/components/site/whatsapp-cta";
import { whatsappUrl } from "@/lib/phone";
import { getSettings } from "@/server/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/philip-martins" },
  title: "Philip Martin's",
  description:
    "In salone lavoriamo con Philip Martin's: formulazioni naturali Made in Italy per capelli ricci, fini, colorati e per il benessere della cute, e la collezione In Amber per capelli e corpo.",
};

type Product = { name: string; kind: string; text?: string; image: StaticImageData };

const NEEDS: { title: string; text: string; products: Product[] }[] = [
  {
    title: "Capelli ricci o mossi",
    text: "La linea Moringa rispetta la forma naturale del riccio e la lascia morbida e definita.",
    products: [
      {
        name: "Moringa Wash",
        kind: "Shampoo",
        text: "Detersione delicata con estratti vegetali, senza appesantire il riccio.",
        image: moringaWash,
      },
      {
        name: "Moringa Rinse",
        kind: "Maschera",
        text: "Districa e nutre con oli vegetali, per ricci elastici e definiti.",
        image: moringaRinse,
      },
    ],
  },
  {
    title: "Capelli fini o indeboliti",
    text: "La linea Babassu ridà corpo ai capelli sottili e a quelli provati dai trattamenti.",
    products: [
      {
        name: "Babassu Wash",
        kind: "Shampoo",
        text: "Lava con delicatezza e rinforza grazie alle proteine idrolizzate.",
        image: babassuWash,
      },
      {
        name: "Babassu Rinse",
        kind: "Maschera",
        text: "Una crema leggera che dà volume senza appesantire le lunghezze.",
        image: babassuRinse,
      },
    ],
  },
  {
    title: "Capelli colorati",
    text: "Per far durare il colore fatto in salone, con lunghezze morbide e luminose.",
    products: [
      {
        name: "Color Repair",
        kind: "Maschera",
        text: "Burri vegetali ed estratti botanici per capelli colorati o trattati.",
        image: colorRepair,
      },
    ],
  },
  {
    title: "Benessere della cute",
    text: "La bellezza dei capelli comincia da una cute sana: i rituali che usiamo nei trattamenti.",
    products: [
      {
        name: "Scalp Scrub",
        kind: "Scrub",
        text: "Uno scrub detossinante che libera e riequilibra il cuoio capelluto.",
        image: scalpScrub,
      },
      {
        name: "32 Pure Essential Oil",
        kind: "Olio",
        text: "Trentadue erbe officinali, rinfrescanti e tonificanti, senza alcool.",
        image: pureEssentialOil,
      },
    ],
  },
];

const IN_AMBER: Product[] = [
  { name: "In Amber Wash", kind: "Shampoo illuminante", image: inAmberWash },
  { name: "In Amber Rinse", kind: "Maschera districante", image: inAmberRinse },
  { name: "In Amber Body Shower", kind: "Gel doccia", image: inAmberBodyShower },
  { name: "In Amber Body Lotion", kind: "Crema corpo", image: inAmberBodyLotion },
];

/** Packshots arrive on white; multiplied over the card they sit on its tone instead of in a white box. */
function Packshot({ product, sizes, tone }: { product: Product; sizes: string; tone: string }) {
  return (
    <div className={`relative aspect-square overflow-hidden ${tone}`}>
      <Image
        src={product.image}
        alt={`${product.name}, Philip Martin's`}
        fill
        sizes={sizes}
        className="scale-[1.15] object-contain mix-blend-multiply transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.2]"
      />
    </div>
  );
}

export default async function PhilipMartinsPage() {
  const { contact } = await getSettings();

  return (
    <>
      <PageIntro
        eyebrow="I nostri prodotti"
        title={["Philip", { em: "Martin's" }]}
        lead="Al nostro fianco c'è un'eccellenza Made in Italy: formulazioni naturali e fragranze avvolgenti che rispettano la pelle."
      />

      <section className="shell grid gap-12 pb-24 lg:grid-cols-12 lg:gap-0 lg:pb-40">
        <div className="lg:col-span-6">
          <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden">
            <Image
              src={bottles}
              alt="I flaconi Philip Martin's allineati sul bancone del salone"
              fill
              preload
              sizes="(min-width: 1024px) 44vw, 92vw"
              className="drift object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:self-center">
          <h2 className="display-lg" data-reveal>
            Perché li abbiamo scelti
          </h2>
          <div
            className="prose-body mt-8 max-w-[33rem] space-y-6"
            data-reveal
            style={{ "--i": 1 } as React.CSSProperties}
          >
            <p>
              Crediamo che la bellezza dei capelli cominci dalla salute della cute. Per questo lavoriamo con
              Philip Martin&apos;s, un marchio italiano che mette al centro ingredienti di origine naturale e
              il rispetto della pelle.
            </p>
            <p>
              Ogni trattamento in salone è anche un&apos;esperienza sensoriale: texture leggere e fragranze
              avvolgenti accompagnano i nostri gesti e trasformano la cura in un momento di benessere.
            </p>
          </div>
        </div>
      </section>

      <section className="shell pb-24 lg:pb-40">
        <p className="eyebrow" data-reveal>
          In salone
        </p>
        <h2 className="display-lg mt-6 max-w-[16ch]" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          Un prodotto per ogni <em>capello</em>
        </h2>

        <div className="mt-14 lg:mt-24">
          {NEEDS.map((need) => (
            <div
              key={need.title}
              className="grid gap-8 border-t border-line py-12 lg:grid-cols-12 lg:gap-0 lg:py-16"
            >
              <div className="lg:col-span-4 lg:pr-12" data-reveal>
                <h3 className="display-md">{need.title}</h3>
                <p className="prose-body mt-4 max-w-[24rem]">{need.text}</p>
              </div>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:col-span-8 lg:grid-cols-3">
                {need.products.map((product, i) => (
                  <li
                    key={product.name}
                    className="group"
                    data-reveal
                    style={{ "--i": i + 1 } as React.CSSProperties}
                  >
                    <Packshot product={product} tone="bg-cover" sizes="(min-width: 1024px) 20vw, 46vw" />
                    <p className="mt-5 text-[0.72rem] font-medium tracking-[0.2em] text-bronze uppercase">
                      {product.kind}
                    </p>
                    <h4 className="font-display mt-2 text-[clamp(1.25rem,1.1rem+0.6vw,1.6rem)] leading-tight">
                      {product.name}
                    </h4>
                    <p className="mt-2 max-w-[22rem] text-[0.95rem] leading-relaxed font-light text-stone">
                      {product.text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-sand">
        <div className="shell grid gap-14 py-24 lg:grid-cols-12 lg:gap-0 lg:py-36">
          <div className="lg:col-span-5">
            <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={inAmber}
                alt="I flaconi della collezione In Amber su una mensola di vetro"
                fill
                sizes="(min-width: 1024px) 36vw, 92vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:self-center">
            <p className="eyebrow" data-reveal>
              La collezione
            </p>
            <h2 className="display-lg mt-6" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
              In <em>Amber</em>
            </h2>
            <p
              className="prose-body mt-8 max-w-[32rem]"
              data-reveal
              style={{ "--i": 2 } as React.CSSProperties}
            >
              Linfa di vite italiana ed estratto di Verbasco, con una fragranza ambrata e speziata che
              accompagna dal lavaggio dei capelli fino alla cura del corpo. Luce per i capelli, morbidezza per
              la pelle.
            </p>
            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-5">
              {IN_AMBER.map((product, i) => (
                <li
                  key={product.name}
                  className="group"
                  data-reveal
                  style={{ "--i": i + 2 } as React.CSSProperties}
                >
                  <Packshot product={product} tone="bg-paper" sizes="(min-width: 1024px) 12vw, 44vw" />
                  <h3 className="font-display mt-4 text-lg leading-tight">{product.name}</h3>
                  <p className="mt-1 text-[0.9rem] font-light text-stone">{product.kind}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="shell grid gap-12 py-24 lg:grid-cols-12 lg:items-end lg:gap-0 lg:py-40">
        <div className="lg:col-span-4">
          <h2 className="display-lg" data-reveal>
            Il rituale continua a casa
          </h2>
          <p
            className="prose-body mt-8 max-w-[30rem]"
            data-reveal
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Tutti i prodotti che usiamo in salone sono disponibili anche per la tua routine quotidiana.
            Chiedici quali sono i più adatti alla tua cute e ai tuoi capelli: ti consigliamo volentieri, anche
            prima di passare.
          </p>
          <div
            className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5"
            data-reveal
            style={{ "--i": 2 } as React.CSSProperties}
          >
            {contact.phone && (
              <ButtonLink href={whatsappUrl(contact.phone)} target="_blank" rel="noreferrer">
                Chiedi su WhatsApp
              </ButtonLink>
            )}
            <TextLink href="/servizi#trattamenti">Scopri i trattamenti</TextLink>
          </div>
        </div>
        <div className="grid grid-cols-5 items-end gap-4 lg:col-span-7 lg:col-start-6 lg:gap-6">
          <div data-reveal="image" className="relative col-span-2 aspect-[3/4] overflow-hidden">
            <Image
              src={bags}
              alt="Le shopper arancioni Philip Martin's"
              fill
              sizes="(min-width: 1024px) 20vw, 36vw"
              className="object-cover"
            />
          </div>
          <div
            data-reveal="image"
            style={{ "--i": 1 } as React.CSSProperties}
            className="relative col-span-3 aspect-[4/3] overflow-hidden"
          >
            <Image
              src={shelves}
              alt="Le mensole illuminate con i prodotti in vendita"
              fill
              sizes="(min-width: 1024px) 30vw, 55vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <WhatsAppCta />
    </>
  );
}
