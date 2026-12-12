"use client";

import { ArrowUpRightIcon } from "@phosphor-icons/react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useState } from "react";

export type ServiceIndexItem = {
  slug: string;
  name: string;
  description: string;
  image: StaticImageData;
  alt: string;
};

/** Category list whose companion photo follows the row being hovered or focused. */
export function ServiceIndex({ items }: { items: ServiceIndexItem[] }) {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-0">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <div data-reveal="image" className="relative aspect-[4/3] overflow-hidden lg:aspect-[4/5]">
            {items.map((item, i) => (
              <Image
                key={item.slug}
                src={item.image}
                alt={item.alt}
                fill
                sizes="(min-width: 1024px) 36vw, 100vw"
                className={`object-cover transition-[opacity,scale] duration-[900ms] ease-soft ${
                  i === active ? "scale-100 opacity-100" : "scale-105 opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <ul className="lg:col-span-6 lg:col-start-7 lg:self-center">
        {items.map((item, i) => (
          <li key={item.slug} data-reveal style={{ "--i": i } as React.CSSProperties}>
            <Link
              href={`/servizi#${item.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group flex items-start justify-between gap-6 border-t border-line py-7 lg:py-9"
            >
              <span>
                <span className="font-display block text-[clamp(1.9rem,1.3rem+2.4vw,3.4rem)] leading-[1.1] transition-[color,translate] duration-500 ease-soft group-hover:translate-x-3 group-hover:text-bronze">
                  {item.name}
                </span>
                <span className="mt-3 block max-w-[32rem] font-light text-stone">{item.description}</span>
              </span>
              <ArrowUpRightIcon
                size={22}
                aria-hidden
                className="mt-3 shrink-0 text-ink transition-transform duration-500 ease-soft group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
