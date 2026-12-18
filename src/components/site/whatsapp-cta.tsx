import { whatsappUrl } from "@/lib/phone";
import { getSettings } from "@/server/catalog";

export async function WhatsAppCta() {
  const { contact } = await getSettings();
  if (!contact.phone) return null;

  return (
    <section className="shell py-28 text-center lg:py-44">
      <p className="eyebrow" data-reveal>
        Per un appuntamento
      </p>
      <p className="mt-8" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
        <a
          href={whatsappUrl(contact.phone)}
          target="_blank"
          rel="noreferrer"
          className="font-display text-[clamp(2.3rem,1rem+6.2vw,6.5rem)] leading-[1.12] text-ink transition-colors duration-500 hover:text-bronze"
        >
          <span className="link-line box-decoration-clone !pb-0">
            Scrivici su <em>WhatsApp</em>
          </span>
        </a>
      </p>
    </section>
  );
}
