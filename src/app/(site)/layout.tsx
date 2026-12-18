import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import { LogoSprite } from "@/components/brand/logo";
import { NavigationProgress } from "@/components/site/navigation-progress";
import { RevealObserver } from "@/components/site/reveal-observer";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { hoursSummary } from "@/lib/hours";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getSettings } from "@/server/catalog";
import "@/styles/site.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-bodoni",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Cinderella's Hair Salon | Parrucchiere a Brescia",
    template: "%s | Cinderella's Hair Salon",
  },
  description:
    "Un rifugio di calma a Brescia. Colore, taglio, piega e trattamenti per cute e capelli con i prodotti Philip Martin's. Per un appuntamento scrivici su WhatsApp.",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: SITE_NAME,
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f4eee6",
};

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { contact, hours } = await getSettings();

  return (
    <html
      lang="it"
      className={`${bodoni.variable} ${jost.variable}`}
      // Tells Next to switch smooth scrolling off while it moves to the top of a new page.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Lets the stylesheet hide reveal targets only when the script that shows them will run. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body>
        <LogoSprite />
        <div className="guides" aria-hidden>
          <div className="shell">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
        <a
          href="#contenuto"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-paper"
        >
          Vai al contenuto
        </a>
        <NavigationProgress />
        <SiteHeader
          address={`${contact.street}, ${contact.zip} ${contact.city}`}
          hoursSummary={hoursSummary(hours).join(" / ")}
          phone={contact.phone}
        />
        <main id="contenuto" className="relative z-10">
          {children}
        </main>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
