import type { Metadata } from "next";
import Image from "next/image";
import cards from "@/assets/salon/cards.jpg";
import deskDetail from "@/assets/salon/desk-detail.jpg";
import overview from "@/assets/salon/overview.jpg";
import passage from "@/assets/salon/passage.jpg";
import washChairs from "@/assets/salon/wash-chairs.jpg";
import { BookingCta } from "@/components/site/booking-cta";
import { PageIntro } from "@/components/site/page-intro";
import { SplitWords } from "@/components/site/split-words";

export const metadata: Metadata = {
  alternates: { canonical: "/il-salone" },
  title: "Il Salone",
  description:
    "Tende di lino, rovere e luce morbida: scopri Cinderella's Beauty Salon a Brescia, un rifugio dove ascolto, gesti lenti e cura profonda guidano ogni appuntamento.",
};

const PRINCIPLES = [
  {
    title: "Ascolto",
    text: "Ogni appuntamento comincia da una conversazione. Capire come vivi i tuoi capelli, cosa desideri e di cosa hanno bisogno è il primo passo di ogni servizio.",
  },
  {
    title: "Gesti lenti",
    text: "Nessuna fretta. Dal lavaggio alla piega ogni passaggio ha il suo tempo: è così che il benessere diventa parte del risultato.",
  },
  {
    title: "Cura profonda",
    text: "La bellezza parte dalla salute. Osserviamo cute e lunghezze e scegliamo trattamenti mirati, con le formulazioni naturali di Philip Martin's.",
  },
];

export default function SalonPage() {
  return (
    <>
      <PageIntro
        eyebrow="Cinderella's Beauty Salon"
        title={["Il", { em: "Salone" }]}
        lead="Un rifugio accogliente a Brescia, dove il tempo rallenta e ogni gesto è dedicato a te e ai tuoi capelli."
      />

      <section className="shell">
        <div data-reveal="image" className="relative aspect-[4/3] overflow-hidden lg:aspect-[16/8]">
          <Image
            src={overview}
            alt="Vista d'insieme del salone: postazione centrale, tende di lino e grandi vetrate"
            fill
            preload
            sizes="(min-width: 1440px) 1280px, 92vw"
            className="drift object-cover"
          />
        </div>
      </section>

      <section className="shell grid gap-12 py-24 lg:grid-cols-12 lg:gap-0 lg:py-40">
        <h2 className="display-lg lg:col-span-5" data-reveal>
          Il nostro modo di prenderci cura
        </h2>
        <ul className="lg:col-span-6 lg:col-start-7">
          {PRINCIPLES.map((item, i) => (
            <li
              key={item.title}
              data-reveal
              style={{ "--i": i } as React.CSSProperties}
              className="grid gap-3 border-t border-line py-8 sm:grid-cols-[11rem_1fr] sm:gap-8 lg:py-10"
            >
              <h3 className="display-md italic">{item.title}</h3>
              <p className="prose-body">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-sand">
        <div className="shell grid gap-12 py-24 lg:grid-cols-12 lg:gap-0 lg:py-36">
          <div className="lg:col-span-6">
            <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={washChairs}
                alt="Le poltrone lavatesta in pelle verde davanti alle mensole illuminate"
                fill
                sizes="(min-width: 1024px) 44vw, 92vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-12 lg:col-span-5 lg:col-start-8">
            <div>
              <h2 className="display-lg" data-reveal>
                Ogni dettaglio, pensato per farti stare bene
              </h2>
              <p
                className="prose-body mt-8 max-w-[32rem]"
                data-reveal
                style={{ "--i": 1 } as React.CSSProperties}
              >
                Tende di lino che filtrano la luce, rovere naturale, pareti curve e nicchie illuminate.
                Abbiamo disegnato uno spazio che accoglie e mette a proprio agio, fino al più piccolo
                particolare.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              <div data-reveal="image" className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src={deskDetail}
                  alt="Un dettaglio del bancone con il fermacarte Cinderella's"
                  fill
                  sizes="(min-width: 1024px) 18vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div
                data-reveal="image"
                style={{ "--i": 1 } as React.CSSProperties}
                className="relative aspect-[3/4] overflow-hidden"
              >
                <Image
                  src={cards}
                  alt="I biglietti da visita in una teca di vetro e ottone"
                  fill
                  sizes="(min-width: 1024px) 18vw, 45vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell grid gap-12 py-24 lg:grid-cols-12 lg:items-center lg:gap-0 lg:py-40">
        <blockquote className="lg:col-span-7">
          <p className="display-lg italic" data-reveal="words">
            <SplitWords parts={["Un momento tutto per te, fatto di relax, cura e semplicità."]} />
          </p>
        </blockquote>
        <div className="lg:col-span-3 lg:col-start-10">
          <div data-reveal="image" className="relative ml-auto aspect-[3/4] w-3/5 overflow-hidden lg:w-full">
            <Image
              src={passage}
              alt="Il passaggio in rovere verso la zona servizi"
              fill
              sizes="(min-width: 1024px) 22vw, 55vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <BookingCta eyebrow="Ti aspettiamo" />
    </>
  );
}
