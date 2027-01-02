import { CALENDARS, SHOWCASE } from "../../content";
import { WallpaperPhone } from "../../phone/wallpaper-phone";
import { lookOf } from "../../ui/button";
import { SAMPLE_DAY, SAMPLES } from "../prerender/samples";

const OPENER = "open-calendar";

/** The three calendars side by side, each as it would look on a phone today. */
export function Calendars() {
  return (
    <section className="calendars" id="calendars" aria-label={SHOWCASE.title}>
      {/* Before the script has loaded, a button still leads to its calendar's address. */}
      <form id={OPENER} hidden />
      <ul>
        {(["life", "year", "goal"] as const).map((cal) => (
          <li key={cal} className="calendar-card">
            <h2>{CALENDARS[cal].name}</h2>
            <p>{CALENDARS[cal].detail}</p>
            <WallpaperPhone design={SAMPLES[cal]} day={SAMPLE_DAY} label={CALENDARS[cal].name} />
            <button
              type="submit"
              className={lookOf({ variant: "secondary", size: "l" })}
              form={OPENER}
              formAction={`/${cal}`}
              data-page={cal}
              aria-label={`${SHOWCASE.open}: ${CALENDARS[cal].name}`}
            >
              {SHOWCASE.open}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
