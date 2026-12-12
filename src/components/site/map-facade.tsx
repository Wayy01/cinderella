"use client";

import { MapPinIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { buttonClass } from "./button-link";

/** The Google map loads only on request, so the page stays light and sets no third-party cookies by default. */
export function MapFacade({ query }: { query: string }) {
  const [shown, setShown] = useState(false);

  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-sand sm:aspect-[16/9] lg:aspect-[16/7]">
      {shown ? (
        <iframe
          title="Mappa: Cinderella's Beauty Salon"
          src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center">
          <MapPinIcon size={30} weight="light" className="text-bronze" aria-hidden />
          <p className="font-display max-w-[22rem] text-2xl leading-snug">{query}</p>
          <button type="button" onClick={() => setShown(true)} className={buttonClass("outline")}>
            Mostra la mappa
          </button>
          <p className="text-xs font-light text-stone">La mappa viene caricata da Google Maps.</p>
        </div>
      )}
    </div>
  );
}
