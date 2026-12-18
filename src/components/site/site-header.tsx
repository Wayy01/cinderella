"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/logo";
import { whatsappUrl } from "@/lib/phone";

const NAV = [
  { href: "/il-salone", label: "Il Salone" },
  { href: "/servizi", label: "Servizi" },
  { href: "/philip-martins", label: "Philip Martin's" },
  { href: "/contatti", label: "Contatti" },
];

export function SiteHeader({
  address,
  hoursSummary,
  phone,
}: {
  address: string;
  hoursSummary: string;
  phone: string;
}) {
  const pathname = usePathname();
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  // The menu is open "on" a page. Arriving on another page closes it, so after a tap it keeps
  // covering the screen until the new page is actually there, then lifts off it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(sentinel.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled && !open;

  // A link to the page you are already on is not a navigation, so nothing would move: take it
  // as "back to the top", which is what clicking the logo on the home page is expected to do.
  const follow = (href: string) => () => {
    if (href !== pathname) return;
    setOpenOn(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute top-0 left-0 h-10 w-px" />

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ease-soft ${
          solid ? "border-b border-line bg-paper/85 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <div className="shell flex h-16 items-center justify-between gap-3 sm:gap-6 lg:h-20">
          <Link
            href="/"
            aria-label="Cinderella's Hair Salon, pagina iniziale"
            onClick={follow("/")}
            className="relative z-10 shrink-0 text-ink"
          >
            <Wordmark className="h-4 w-auto min-[380px]:h-[1.15rem] lg:h-[1.35rem]" />
          </Link>

          <nav aria-label="Principale" className="hidden items-center gap-9 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={follow(item.href)}
                aria-current={pathname === item.href ? "page" : undefined}
                className="link-grow text-[0.74rem] font-medium uppercase tracking-[0.18em] whitespace-nowrap text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="relative z-10 flex items-center gap-2">
            {phone && (
              <a
                href={whatsappUrl(phone)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpenOn(null)}
                aria-label="Scrivici su WhatsApp"
                className="inline-flex h-10 items-center rounded-full bg-ink px-3 text-[0.7rem] min-[380px]:px-5 font-medium uppercase tracking-[0.18em] text-paper transition-[background-color,transform] duration-500 ease-soft hover:bg-moss active:scale-[0.98] lg:h-11 lg:px-6"
              >
                WhatsApp
              </a>
            )}
            <button
              type="button"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Chiudi il menu" : "Apri il menu"}
              onClick={() => setOpenOn(open ? null : pathname)}
              className="relative -mr-2.5 flex size-11 shrink-0 items-center justify-center lg:hidden"
            >
              <span
                className={`absolute h-px w-6 bg-ink transition-transform duration-500 ease-soft ${
                  open ? "rotate-45" : "-translate-y-[4px]"
                }`}
              />
              <span
                className={`absolute h-px w-6 bg-ink transition-transform duration-500 ease-soft ${
                  open ? "-rotate-45" : "translate-y-[4px]"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-mobile"
        inert={!open}
        className={`fixed inset-0 z-40 flex flex-col bg-paper transition-[opacity,visibility] ease-soft lg:hidden ${
          open ? "visible opacity-100 duration-500" : "invisible opacity-0 duration-300"
        }`}
      >
        <nav
          aria-label="Menu"
          className="shell flex flex-1 flex-col justify-center gap-1 overflow-y-auto pt-24 pb-6"
        >
          {[{ href: "/", label: "Home" }, ...NAV].map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={follow(item.href)}
              aria-current={pathname === item.href ? "page" : undefined}
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
              className={`font-display py-2 text-[clamp(2rem,9vw,3rem)] leading-tight text-ink transition-[opacity,transform] duration-700 ease-soft aria-[current=page]:italic aria-[current=page]:text-bronze ${
                open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="shell border-t border-line py-6 text-sm leading-relaxed font-light text-stone">
          <p>{address}</p>
          <p>{hoursSummary}</p>
        </div>
      </div>
    </>
  );
}
