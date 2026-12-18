"use client";

import { PauseIcon, PlayIcon, SpeakerHighIcon, SpeakerSlashIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import welcome from "@/assets/salon/welcome.jpg";

const controlClass =
  "flex size-11 items-center justify-center rounded-full bg-paper/85 text-ink backdrop-blur-sm transition-[background-color,transform] duration-500 ease-soft hover:bg-paper active:scale-95";

/**
 * The salon's welcome film loops with sound when allowed and runs only while it is on
 * screen. An opening frame sits underneath as a photo, so the arch is never empty while the film
 * loads and stays a still for visitors who ask for reduced motion.
 */
export function HeroFilm({ className = "" }: { className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const held = useRef(false);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      held.current = true;
      return;
    }
    const film = video.current!;
    let visible = false;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return film.pause();
      if (held.current) return;

      film.play().catch((error) => {
        // Retry silently only when the browser blocks audible autoplay.
        if (error.name !== "NotAllowedError" || film.muted || !visible || held.current) return;
        film.muted = true;
        setMuted(true);
        film.play().catch(() => {});
      });
    });
    io.observe(film);
    return () => {
      visible = false;
      io.disconnect();
    };
  }, []);

  const toggle = () => {
    held.current = playing;
    if (playing) video.current!.pause();
    else video.current!.play().catch(() => {});
  };

  return (
    <div className={`relative aspect-[9/16] p-3 ${className}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 animate-fade rounded-t-full border border-gold/60 [animation-delay:1000ms]"
      />
      <div className="relative h-full animate-unveil overflow-hidden rounded-t-full [animation-delay:200ms]">
        <div className="absolute inset-0 animate-settle [animation-delay:200ms]">
          <Image
            src={welcome}
            alt="Una donna apre la porta a vetri del salone"
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1280px) 28rem, (min-width: 768px) 38vw, 92vw"
            className="object-cover"
          />
          <video
            ref={video}
            src="/video/donna.mp4"
            muted={muted}
            loop
            playsInline
            preload="none"
            aria-label="Visita guidata del salone"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <div className="absolute right-4 bottom-4 flex animate-fade gap-2 [animation-delay:1400ms]">
          <button
            type="button"
            onClick={() => setMuted(!muted)}
            aria-label={muted ? "Attiva l’audio" : "Disattiva l’audio"}
            className={controlClass}
          >
            {muted ? <SpeakerSlashIcon size={18} /> : <SpeakerHighIcon size={18} />}
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Metti in pausa il video" : "Riproduci il video"}
            className={controlClass}
          >
            {playing ? <PauseIcon size={15} weight="fill" /> : <PlayIcon size={15} weight="fill" />}
          </button>
        </div>
      </div>
    </div>
  );
}
