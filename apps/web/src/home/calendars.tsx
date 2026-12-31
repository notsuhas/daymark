import { formatDay, type TDay } from "@daymark/core";

import { CALENDARS, SHOWCASE, type TCalendar } from "../content/strings";
import { WallpaperPhone } from "../phone/wallpaper-phone";
import { Button } from "../ui/button";

const SAMPLE_AGE_DAYS = 31 * 365;

interface ICalendars {
  born: string;
  today: TDay;
  onOpen: (calendar: TCalendar) => void;
}

/** The three calendars side by side, each as it would look on a phone today. */
export function Calendars(props: ICalendars) {
  const { born, today, onOpen } = props;
  const samples = [
    {
      cal: "life",
      theme: "harbor",
      design: { cal: "life", mark: "dot", born: born || formatDay(today - SAMPLE_AGE_DAYS) },
    },
    { cal: "year", theme: "chart", design: { cal: "year", group: "months", mark: "dot" } },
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
    <section className="calendars" id="calendars" aria-label={SHOWCASE.title}>
      <ul>
        {samples.map(({ cal, theme, design }) => (
          <li key={cal} className="calendar-card">
            <h2>{CALENDARS[cal].name}</h2>
            <p>{CALENDARS[cal].detail}</p>
            <WallpaperPhone
              design={design}
              theme={theme}
              today={today}
              label={CALENDARS[cal].name}
            />
            <Button
              variant="secondary"
              size="l"
              aria-label={`${SHOWCASE.open}: ${CALENDARS[cal].name}`}
              onClick={() => onOpen(cal)}
            >
              {SHOWCASE.open}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
