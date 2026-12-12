import type { Metadata } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import Link from "next/link";
import "@/styles/site.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-bodoni",
});
const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: "Pagina non trovata | Cinderella's Beauty Salon",
};

export default function GlobalNotFound() {
  return (
    <html lang="it" className={`${bodoni.variable} ${jost.variable}`}>
      <body>
        <main className="shell flex min-h-[100dvh] flex-col items-center justify-center py-24 text-center">
          <p className="eyebrow">Errore 404</p>
          <h1 className="display-xl mt-6">
            Pagina non <em>trovata</em>
          </h1>
          <p className="lead mt-6 max-w-[30rem]">
            La pagina che cerchi non esiste o è stata spostata. Torna alla home per continuare.
          </p>
          <Link
            href="/"
            className="mt-10 inline-flex h-13 items-center rounded-full bg-ink px-7 text-[0.75rem] font-medium tracking-[0.18em] text-paper uppercase transition-colors duration-500 hover:bg-moss"
          >
            Torna alla home
          </Link>
        </main>
      </body>
    </html>
  );
}
