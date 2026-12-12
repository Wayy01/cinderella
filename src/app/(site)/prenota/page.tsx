import type { Metadata } from "next";
import { BookingFlow } from "@/components/site/booking-flow";
import { getCatalog, getClosures, getSettings } from "@/server/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/prenota" },
  title: "Prenota",
  description:
    "Prenota online il tuo appuntamento da Cinderella's Beauty Salon a Brescia: scegli il servizio, il giorno e l'orario che preferisci.",
};

export default async function BookingPage() {
  const [catalog, settings, closures] = await Promise.all([getCatalog(), getSettings(), getClosures()]);
  const { contact } = settings;

  return (
    <div className="bg-paper">
      <section className="shell pt-32 pb-24 lg:pt-44 lg:pb-36">
        <p className="eyebrow animate-fade">Prenotazione online</p>
        <h1 className="display-lg mt-5 animate-fade [animation-delay:120ms]">
          Prenota il tuo <em>momento</em>
        </h1>
        <div className="mt-12 lg:mt-16">
          <BookingFlow
            catalog={catalog}
            hours={settings.hours}
            rules={settings.booking}
            closures={closures.map(({ startDate, endDate }) => ({
              startDate,
              endDate,
            }))}
            address={`${contact.street}, ${contact.zip} ${contact.city}`}
            phone={contact.phone}
          />
        </div>
      </section>
    </div>
  );
}
