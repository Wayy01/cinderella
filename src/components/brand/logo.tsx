import { LOGO_MONOGRAM, LOGO_TAGLINE, LOGO_WORDMARK } from "./logo-paths";

const symbols = {
  "logo-monogram": LOGO_MONOGRAM,
  "logo-wordmark": LOGO_WORDMARK,
  "logo-tagline": LOGO_TAGLINE,
};

/** Rendered once per document; every logo instance then points at these symbols. */
export function LogoSprite() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      {Object.entries(symbols).map(([id, { w, h, d }]) => (
        <symbol key={id} id={id} viewBox={`0 0 ${w} ${h}`}>
          <path fill="currentColor" fillRule="evenodd" d={d} />
        </symbol>
      ))}
    </svg>
  );
}

function Mark({ id, className }: { id: keyof typeof symbols; className?: string }) {
  const { w, h } = symbols[id];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
      <use href={`#${id}`} />
    </svg>
  );
}

export function Monogram({ className }: { className?: string }) {
  return <Mark id="logo-monogram" className={className} />;
}

export function Wordmark({ className }: { className?: string }) {
  return <Mark id="logo-wordmark" className={className} />;
}

export function Tagline({ className }: { className?: string }) {
  return <Mark id="logo-tagline" className={className} />;
}
