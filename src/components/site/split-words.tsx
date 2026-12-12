import { Fragment, type CSSProperties } from "react";

type Part = string | { em: string };

/**
 * Wraps each word in a mask so headlines rise word by word however they wrap.
 * `load` animates immediately (hero); otherwise the parent's `data-reveal="words"` triggers it.
 * `start` carries the stagger on when one headline is set as several lines.
 */
export function SplitWords({
  parts,
  load = false,
  start = 0,
}: {
  parts: Part[];
  load?: boolean;
  start?: number;
}) {
  let index = start;
  return parts.map((part, p) => {
    const italic = typeof part !== "string";
    const words = (italic ? part.em : part).split(" ");
    return (
      <Fragment key={p}>
        {words.map((word) => {
          const i = index++;
          const style = load ? { animationDelay: `${150 + i * 70}ms` } : ({ "--w": i } as CSSProperties);
          return (
            <Fragment key={i}>
              <span className="word-mask">
                <span className={`${load ? "animate-rise" : ""} ${italic ? "italic" : ""}`} style={style}>
                  {word}
                </span>
              </span>{" "}
            </Fragment>
          );
        })}
      </Fragment>
    );
  });
}
