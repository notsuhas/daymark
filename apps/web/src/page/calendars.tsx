import { formatDay, type TDay } from "@daymark/core";

import { CALENDARS, SHOWCASE, type TCalendar } from "../content/strings";
import { WallpaperPhone } from "../phone/wallpaper-phone";

interface ICalendars {
  born: string;
  today: TDay;
  onPick: (calendar: TCalendar) => void;
}

const SAMPLE_AGE_DAYS = 31 * 365;

/** The three calendars side by side, each as it would look on a phone today. */
export function Calendars(props: ICalendars) {
  const { born, today, onPick } = props;
  const samples = [
    {
      cal: "life",
      theme: "harbor",
      design: { cal: "life", born: born || formatDay(today - SAMPLE_AGE_DAYS) },
    },
    { cal: "year", theme: "chart", design: { cal: "year", group: "months", mark: "square" } },
    {
      cal: "goal",
      theme: "brick",
      design: {
        cal: "goal",
        title: SHOWCASE.goal,
        mark: "dot",
        from: formatDay(today - 60),
        to: formatDay(today + 73),
      },
    },
  ] as const;

  return (
    <section className="calendars" id="calendars">
      <h2>{SHOWCASE.title}</h2>
      <ul>
        {samples.map(({ cal, theme, design }) => (
          <li key={cal}>
            <WallpaperPhone
              design={design}
              theme={theme}
              today={today}
              label={CALENDARS[cal].name}
            />
            <h3>{CALENDARS[cal].name}</h3>
            <p>{CALENDARS[cal].detail}</p>
            <a className="button button-quiet" href="#make" onClick={() => onPick(cal)}>
              {SHOWCASE.pick[cal]}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
