"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import Image, { type StaticImageData } from "next/image";
import { useRef, type PointerEvent } from "react";

export type GalleryItem = {
  image: StaticImageData;
  alt: string;
  shape: "tall" | "wide";
};

const shapes = {
  tall: "aspect-[3/4] h-[21rem] sm:h-[26rem] lg:h-[34rem]",
  wide: "aspect-[4/3] h-[15rem] sm:h-[19rem] lg:h-[25rem]",
};

/** Horizontal strip of photos: native swipe on touch, click-and-drag with a mouse, arrows for keyboards. */
export function Gallery({ title, items }: { title: string; items: GalleryItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const step = (direction: 1 | -1) =>
    track.current!.scrollBy({
      left: direction * track.current!.clientWidth * 0.7,
      behavior: "smooth",
    });

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    drag.current = {
      x: e.clientX,
      left: track.current!.scrollLeft,
      moved: false,
    };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const delta = e.clientX - drag.current.x;
    if (Math.abs(delta) > 4 && !drag.current.moved) {
      drag.current.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (drag.current.moved) track.current!.scrollLeft = drag.current.left - delta;
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  return (
    <section aria-label={title}>
      <div className="shell flex items-end justify-between gap-6">
        <h2 className="display-lg" data-reveal>
          {title}
        </h2>
        <div className="flex shrink-0 gap-2" data-reveal>
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              onClick={() => step(direction)}
              aria-label={direction === -1 ? "Foto precedenti" : "Foto successive"}
              className="flex size-12 items-center justify-center rounded-full border border-ink/25 text-ink transition-[background-color,border-color,color,transform] duration-500 ease-soft hover:border-ink hover:bg-ink hover:text-paper active:scale-95"
            >
              {direction === -1 ? <ArrowLeftIcon size={18} /> : <ArrowRightIcon size={18} />}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={track}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        // Revealed as one group, so photos further along the strip are ready before they are swiped to.
        data-reveal="image"
        className="no-scrollbar mt-10 flex cursor-grab items-end gap-4 overflow-x-auto overscroll-x-contain bleed-x select-none active:cursor-grabbing lg:mt-14 lg:gap-6"
      >
        {items.map((item, i) => (
          <div
            key={item.image.src}
            style={{ "--i": Math.min(i, 3) } as React.CSSProperties}
            className={`relative shrink-0 overflow-hidden ${shapes[item.shape]}`}
          >
            <Image
              src={item.image}
              alt={item.alt}
              fill
              draggable={false}
              sizes="(min-width: 1024px) 34rem, 75vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
