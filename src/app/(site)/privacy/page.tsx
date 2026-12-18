import type { Metadata } from "next";
import { getSettings } from "@/server/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy e cookie",
  description:
    "Informativa sul trattamento dei dati personali e sull'uso dei cookie di Cinderella's Hair Salon.",
};

export default async function PrivacyPage() {
  const { contact } = await getSettings();

  return (
    <div className="bg-paper">
      <article className="shell pt-32 pb-24 lg:pt-48 lg:pb-36">
        <h1 className="display-lg">Privacy e cookie</h1>

        <div className="prose-body legal mt-12 max-w-[44rem] space-y-10">
          <section>
            <h2>Titolare del trattamento</h2>
            <p>
              Cinderella&apos;s Hair Salon di Silva Tafa, {contact.street}, {contact.zip} {contact.city} (
              {contact.province}). P.IVA 04816390985.
              {contact.email && (
                <>
                  {" "}
                  Per qualsiasi richiesta puoi scrivere a{" "}
                  <a href={`mailto:${contact.email}`} className="link-line text-ink">
                    {contact.email}
                  </a>
                  .
                </>
              )}
            </p>
          </section>

          <section>
            <h2>Quali dati raccogliamo</h2>
            <p>
              I link a WhatsApp aprono una chat con il salone. Scegli tu se inviare il messaggio.
              Quando ci contatti per un appuntamento, riceviamo i tuoi recapiti e le informazioni che
              ci comunichi, come il servizio richiesto, il giorno e l&apos;orario che preferisci.
            </p>
          </section>

          <section>
            <h2>Perché li usiamo</h2>
            <p>
              Usiamo questi dati soltanto per gestire il tuo appuntamento: confermarlo, ricordartelo,
              avvisarti di eventuali variazioni e organizzare il lavoro in salone. La base giuridica è
              l&apos;esecuzione del servizio che ci hai richiesto.
            </p>
            <p>Non usiamo i tuoi dati per finalità di marketing e non li cediamo a terzi.</p>
          </section>

          <section>
            <h2>Per quanto tempo li conserviamo</h2>
            <p>
              Conserviamo i dati per il tempo necessario a gestire gli appuntamenti e il rapporto con la
              cliente, e comunque non oltre i termini previsti dalla legge. Puoi chiederne la cancellazione in
              qualsiasi momento.
            </p>
          </section>

          <section>
            <h2>I tuoi diritti</h2>
            <p>
              Puoi chiedere in ogni momento di accedere ai tuoi dati, correggerli, cancellarli o limitarne il
              trattamento, e puoi opporti al loro utilizzo. Hai inoltre il diritto di presentare un reclamo al
              Garante per la protezione dei dati personali.
            </p>
          </section>

          <section>
            <h2>Cookie</h2>
            <p>
              Questo sito non utilizza cookie di profilazione né strumenti di tracciamento e durante la
              navigazione non salva alcun cookie sul tuo dispositivo. La mappa nella pagina
              Contatti viene caricata da Google Maps solo se scegli di visualizzarla: in quel caso Google può
              impostare i propri cookie secondo la sua informativa.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
