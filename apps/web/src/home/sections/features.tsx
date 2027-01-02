import type { TDesign } from "@daymark/core";
import type { ReactNode } from "react";

import { DEPLOYMENT } from "../../../site.config";
import { FEATURES, SITE } from "../../content";
import { lookOf } from "../../ui/button";
import { SAMPLE_DAY, SAMPLES } from "../prerender/samples";

const NIGHTS = [0, 1, 2, 3, 4];

/** What a wallpaper can show besides the time that has passed, each with a real one. */
export function Features() {
  const { wins, distance, nights, chapters, dates, words, link, free } = FEATURES;

  return (
    <section className="features" id="features">
      <header>
        <h2>{FEATURES.title}</h2>
        <p>{FEATURES.lead}</p>
      </header>
      <div className="feature-grid">
        <Feature name="wins" {...wins}>
          <Drawing design={SAMPLES.wins} label={wins.title} />
        </Feature>
        <Feature name="distance" {...distance}>
          <Drawing design={SAMPLES.distance} label={distance.title} />
        </Feature>
        <Feature name="nights" {...nights}>
          <div className="nights">
            {NIGHTS.map((ahead) => (
              <Drawing
                key={ahead}
                design={SAMPLES.night}
                label={nights.label(ahead)}
                ahead={ahead}
              />
            ))}
          </div>
        </Feature>
        <Feature name="chapters" {...chapters}>
          <Drawing design={SAMPLES.chapters} label={chapters.title} />
        </Feature>
        <Feature name="dates" {...dates}>
          <Drawing design={SAMPLES.dates} label={dates.title} />
        </Feature>
        <Feature name="words" {...words}>
          <p className="feature-words">
            {words.sample} <span>{words.author}</span>
          </p>
        </Feature>
        <Feature name="link" {...link}>
          <a className={lookOf({ variant: "secondary" })} href="/mine" data-page="mine">
            {link.action}
          </a>
        </Feature>
        <Feature name="free" {...free}>
          <a className={lookOf({ variant: "secondary" })} href={DEPLOYMENT.repo}>
            {SITE.code}
          </a>
        </Feature>
      </div>
    </section>
  );
}

function Feature(props: { name: string; title: string; body: string; children: ReactNode }) {
  const { name, title, body, children } = props;

  return (
    <article className={`feature feature-${name}`}>
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
      {children}
    </article>
  );
}

/** Only the dots, without a phone around them. `live.ts` draws them. */
function Drawing(props: { design: TDesign; label: string; ahead?: number }) {
  const { design, label, ahead = 0 } = props;

  return (
    <canvas
      role="img"
      aria-label={label}
      width={design.w}
      height={design.h}
      data-day={SAMPLE_DAY}
      data-ahead={ahead}
      data-design={JSON.stringify(design)}
    />
  );
}
