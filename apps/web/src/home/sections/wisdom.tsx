import type { CSSProperties } from "react";

import { HERO, WISDOM } from "../../content";
import { lookOf } from "../../ui/button";

/** One big quote. Its words light up one after another while it scrolls into view. */
export function Wisdom() {
  const words = WISDOM.text.split(" ");

  return (
    <section className="wisdom">
      <blockquote>
        <p>
          {words.map((word, place) => {
            const style: CSSProperties & Record<"--at", number> = { "--at": place / words.length };

            return (
              <span key={`${place}-${word}`} style={style}>
                {word}{" "}
              </span>
            );
          })}
        </p>
        <footer>
          <strong>{WISDOM.author}</strong>
          <cite>{WISDOM.work}</cite>
        </footer>
      </blockquote>
      <a className={lookOf({ variant: "primary", size: "l" })} href="#calendars">
        {HERO.action}
      </a>
    </section>
  );
}
