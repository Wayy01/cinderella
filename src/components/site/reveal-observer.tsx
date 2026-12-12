"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PHOTO_FRAME = '[data-reveal="image"]';

/**
 * Marks every `[data-reveal]` element as it scrolls into view; the motion itself lives in site.css.
 * Photo frames are also marked once their photo has actually loaded, so the cover never lifts
 * off an empty frame and leaves the photo to pop in afterwards.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );

    const watched = new WeakSet<HTMLImageElement>();
    // A data attribute rather than a class: React rewrites `class` when an element's classes change.
    const ready = (img: HTMLImageElement) => {
      img.closest<HTMLElement>(PHOTO_FRAME)!.dataset.ready = "";
    };
    // Decoding first keeps the reveal from stuttering on a large photo.
    const settle = (img: HTMLImageElement) =>
      img.decode().then(
        () => ready(img),
        () => ready(img),
      );

    const scan = () => {
      for (const el of document.querySelectorAll("[data-reveal]:not(.is-in)")) io.observe(el);

      for (const img of document.querySelectorAll<HTMLImageElement>(`${PHOTO_FRAME}:not([data-ready]) img`)) {
        if (watched.has(img)) continue;
        watched.add(img);
        if (img.complete) settle(img);
        else {
          img.addEventListener("load", () => settle(img), { once: true });
          // A photo that fails still gets uncovered, so its alt text is not left hidden.
          img.addEventListener("error", () => ready(img), { once: true });
        }
      }
    };
    scan();

    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
