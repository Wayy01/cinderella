import type { Metadata } from "next";
import Image from "next/image";
import bags from "@/assets/salon/bags.jpg";
import bottles from "@/assets/salon/bottles.jpg";
import shelves from "@/assets/salon/shelves.jpg";
import { BookingCta } from "@/components/site/booking-cta";
import { TextLink } from "@/components/site/button-link";
import { PageIntro } from "@/components/site/page-intro";

export const metadata: Metadata = {
  alternates: { canonical: "/philip-martins" },
  title: "Philip Martin's",
  description:
    "In salone lavoriamo con Philip Martin's: formulazioni naturali Made in Italy e fragranze avvolgenti che rispettano la pelle e restituiscono luce, morbidezza e vitalità.",
};

const QUALITIES = [
  {
    title: "Luce",
    text: "Capelli che riflettono la luce in modo naturale, senza appesantire.",
  },
  {
    title: "Morbidezza",
    text: "Lunghezze nutrite, setose al tatto e facili da pettinare.",
  },
  {
    title: "Vitalità",
    text: "Corpo ed elasticità ritrovati, dalla radice alle punte.",
  },
];

export default function PhilipMartinsPage() {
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

      <section className="bg-sand">
        <div className="shell py-24 lg:py-36">
          <h2 className="display-lg max-w-[18ch]" data-reveal>
            Quello che restituiscono ai tuoi capelli
          </h2>
          <ul className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-0 lg:mt-20">
            {QUALITIES.map((item, i) => (
              <li
                key={item.title}
                data-reveal
                style={{ "--i": i } as React.CSSProperties}
                className="border-t border-ink/20 pt-7 sm:pr-10"
              >
                <h3 className="display-md italic">{item.title}</h3>
                <p className="prose-body mt-4 max-w-[20rem]">{item.text}</p>
              </li>
            ))}
          </ul>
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
            I prodotti che usiamo in salone sono disponibili anche per la tua routine quotidiana. Ti
            consigliamo quelli più adatti alla tua cute e ai tuoi capelli.
          </p>
          <div className="mt-9" data-reveal style={{ "--i": 2 } as React.CSSProperties}>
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

      <BookingCta />
    </>
  );
}
