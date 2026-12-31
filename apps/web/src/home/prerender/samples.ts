import { formatDay, parseDay, parseDesign, THEMES, type TDesign } from "@daymark/core";

import { SHOWCASE } from "../../content";

const SCREEN = { w: "804", h: "1748" };
const SAMPLE_AGE_DAYS = 31 * 365;
/** The page is made ahead of time, for this day. `live.ts` then moves the dates to today. */
export const SAMPLE_DAY = parseDay("2026-01-01") ?? 0;

type TTheme = (typeof THEMES)[number]["id"];

function sample(theme: TTheme, choices: Record<string, string>): TDesign {
  const colors = THEMES.find(({ id }) => id === theme);
  const parsed = parseDesign({ ...colors, mark: "dot", ...choices, ...SCREEN });

  if (!parsed.ok) throw new Error(`The ${theme} sample is wrong: ${parsed.message}`);

  return parsed.design;
}

const dayFrom = (days: number) => formatDay(SAMPLE_DAY + days);

/** The wallpapers on the front page. */
export const SAMPLES = {
  hero: sample("harbor", { cal: "year" }),
  life: sample("harbor", { cal: "life", born: dayFrom(-SAMPLE_AGE_DAYS) }),
  year: sample("chart", { cal: "year", group: "months" }),
  goal: sample("brick", {
    cal: "goal",
    title: SHOWCASE.goal,
    from: dayFrom(-60),
    to: dayFrom(73),
  }),
};
