import type { TCalendar } from "../content";

export const OPENER = "button[data-calendar]";

/** The calendar whose button was pressed. */
export function calendarOf({ target }: Event): TCalendar | undefined {
  const button = target instanceof Element ? target.closest<HTMLElement>(OPENER) : undefined;

  switch (button?.dataset["calendar"]) {
    case "life":
      return "life";
    case "year":
      return "year";
    case "goal":
      return "goal";
    default:
      return undefined;
  }
}
