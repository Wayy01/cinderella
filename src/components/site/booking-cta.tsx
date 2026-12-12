import Link from "next/link";

/** The closing invitation shared by every page. */
export function BookingCta({ eyebrow = "Un momento tutto per te" }: { eyebrow?: string }) {
  return (
    <section className="shell py-28 text-center lg:py-44">
      <p className="eyebrow" data-reveal>
        {eyebrow}
      </p>
      <p className="mt-8" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
        <Link
          href="/prenota"
          className="font-display text-[clamp(2.3rem,1rem+6.2vw,6.5rem)] leading-[1.12] text-ink transition-colors duration-500 hover:text-bronze"
        >
          <span className="link-line box-decoration-clone !pb-0">
            Prenota un <em>appuntamento</em>
          </span>
        </Link>
      </p>
    </section>
  );
}
