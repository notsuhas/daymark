import { formatDay, parseDay, weekOfLife, type TDay } from "@daymark/core";

import { HERO } from "../content/strings";
import { WallpaperPhone } from "../phone/wallpaper-phone";
import { Field } from "../ui/field";
import { WeekField } from "./week-field";

const WEEKS = 90 * 52;
const SAMPLE_AGE_DAYS = 31 * 365;

interface IHero {
  born: string;
  today: TDay;
  onBornChange: (born: string) => void;
}

export function Hero(props: IHero) {
  const { born, today, onBornChange } = props;
  const birthday = parseDay(born);
  const week = birthday === undefined ? undefined : weekOfLife(birthday, today);
  const isPlaced = week !== undefined && week >= 0 && week < WEEKS;

  return (
    <section className="hero">
      <div className="hero-details">
        <h1>{HERO.title}</h1>
        <p className="hero-lead">{HERO.lead}</p>
        <div className="hero-start">
          <Field
            label={HERO.bornLabel}
            type="date"
            autoComplete="bday"
            min="1900-01-01"
            max={formatDay(today)}
            value={born}
            onChange={onBornChange}
          />
          <a className="button" href="#make">
            {HERO.action}
          </a>
          <p className="hero-place" aria-live="polite">
            {isPlaced
              ? HERO.place((week + 1).toLocaleString(), WEEKS.toLocaleString())
              : HERO.empty}
          </p>
        </div>
      </div>
      <div className="hero-phone">
        <WallpaperPhone
          design={{ cal: "life", born: isPlaced ? born : formatDay(today - SAMPLE_AGE_DAYS) }}
          theme="harbor"
          today={today}
          label={HERO.phone}
        />
      </div>
      <WeekField total={WEEKS} current={isPlaced ? week : undefined} />
    </section>
  );
}
