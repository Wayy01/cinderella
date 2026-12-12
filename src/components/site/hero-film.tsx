"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import welcome from "@/assets/salon/welcome.jpg";

/**
 * The salon's welcome film in an arched frame: silent, looping, and running only while it is on
 * screen. Its first frame sits underneath as a photo, so the arch is never empty while the film
 * loads and stays a still for visitors who ask for reduced motion.
 */
export function HeroFilm({ className = "" }: { className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const held = useRef(false);
  const [playing, setPlaying] = useState(false);

  // Browsers may refuse to start a film on their own (iOS in Low Power Mode) and reject a start
  // that a pause cuts short. Either way the still stays up and the button can start it.
  const play = () => video.current!.play().catch(() => {});

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      held.current = true;
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.current!.pause();
      else if (!held.current) play();
    });
    io.observe(video.current!);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    held.current = playing;
    if (playing) video.current!.pause();
    else play();
  };

  return (
    <div className={`relative aspect-[2/3] p-3 ${className}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 animate-fade rounded-t-full border border-gold/60 [animation-delay:1000ms]"
      />
      <div className="relative h-full animate-unveil overflow-hidden rounded-t-full [animation-delay:200ms]">
        <div className="absolute inset-0 animate-settle [animation-delay:200ms]">
          <Image
            src={welcome}
            alt="La porta a vetri del salone si apre sull'interno illuminato"
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1280px) 28rem, (min-width: 768px) 38vw, 92vw"
            className="object-cover"
          />
          <video
            ref={video}
            src="/video/welcome.mp4"
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Metti in pausa il video" : "Riproduci il video"}
          className="absolute right-4 bottom-4 flex size-11 animate-fade items-center justify-center rounded-full bg-paper/85 text-ink backdrop-blur-sm transition-[background-color,transform] duration-500 ease-soft [animation-delay:1400ms] hover:bg-paper active:scale-[0.96]"
        >
          {playing ? <PauseIcon size={15} weight="fill" /> : <PlayIcon size={15} weight="fill" />}
        </button>
      </div>
    </div>
  );
}
