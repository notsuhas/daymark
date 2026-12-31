import type { TDay } from "@daymark/core";

import { HERO } from "../content/strings";
import { WallpaperPhone } from "../phone/wallpaper-phone";
import { ButtonLink } from "../ui/button";

export function Hero(props: { today: TDay }) {
  const { today } = props;

  return (
    <section className="hero">
      <div className="hero-text">
        <h1>{HERO.title}</h1>
        <p className="hero-lead">{HERO.lead}</p>
        <div className="hero-action">
          <ButtonLink variant="primary" size="l" href="#calendars">
            {HERO.action}
          </ButtonLink>
          <span>{HERO.note}</span>
        </div>
      </div>
      <div className="hero-phone">
        <WallpaperPhone
          isTurned
          design={{ cal: "year", mark: "dot" }}
          theme="harbor"
          today={today}
          label={HERO.phone}
        />
      </div>
    </section>
  );
}
