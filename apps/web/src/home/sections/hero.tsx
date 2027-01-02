import { HERO } from "../../content";
import { WallpaperPhone } from "../../phone/wallpaper-phone";
import { lookOf } from "../../ui/button";
import { SAMPLE_DAY, SAMPLES } from "../prerender/samples";

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-text">
        <h1>{HERO.title}</h1>
        <p className="hero-lead">{HERO.lead}</p>
        <div className="hero-action">
          <a className={lookOf({ variant: "primary", size: "l" })} href="#calendars">
            {HERO.action}
          </a>
          <a className={lookOf({ variant: "ghost", size: "l" })} href="#edit">
            {HERO.edit}
          </a>
          <span>{HERO.note}</span>
        </div>
      </div>
      <div className="hero-phone">
        <WallpaperPhone isTurned design={SAMPLES.hero} day={SAMPLE_DAY} label={HERO.phone} />
      </div>
    </section>
  );
}
