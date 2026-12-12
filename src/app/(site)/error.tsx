"use client";

import { buttonClass } from "@/components/site/button-link";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="shell flex min-h-[80dvh] flex-col items-center justify-center py-32 text-center">
      <p className="eyebrow">Qualcosa non ha funzionato</p>
      <h1 className="display-lg mt-6">
        Riprova tra <em>un momento</em>
      </h1>
      <p className="lead mt-6 max-w-[32rem]">
        Non siamo riusciti a caricare questa pagina. Riprova: se il problema continua, contattaci in salone.
      </p>
      <button type="button" onClick={reset} className={`${buttonClass("solid")} mt-10`}>
        Riprova
      </button>
    </section>
  );
}
