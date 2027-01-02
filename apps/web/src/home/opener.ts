import type { TCalendar } from "../content";

/** What the panel can show: the setup of a calendar, or the saved wallpaper. */
export type TPage = TCalendar | "mine";

export const PAGES: readonly TPage[] = ["life", "year", "goal", "mine"];

export const OPENER = "[data-page]";

/** The page at an address. Every other address shows the front page. */
export function pageAt(pathname: string): TPage | undefined {
  return PAGES.find((page) => pathname === `/${page}` || pathname === `/${page}/`);
}

/** The page whose button was pressed. */
export function pageOf({ target }: Event): TPage | undefined {
  const button = target instanceof Element ? target.closest<HTMLElement>(OPENER) : undefined;

  return pageAt(`/${button?.dataset["page"]}`);
}
