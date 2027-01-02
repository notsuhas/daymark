import {
  formatDay,
  parseDay,
  parseDesign,
  THEMES,
  writeMilestones,
  type TDesign,
} from "@daymark/core";

import { FEATURES, SHOWCASE } from "../../content";

const SCREEN = { w: "804", h: "1748" };
const SAMPLE_AGE_DAYS = 31 * 365;
/** The page is made ahead of time, for this day. `live.ts` then moves the dates to today. */
export const SAMPLE_DAY = parseDay("2026-01-01") ?? 0;

type TTheme = (typeof THEMES)[number]["id"];

function sample(theme: TTheme, choices: Record<string, string>): TDesign {
  const colors = THEMES.find(({ id }) => id === theme);
  const parsed = parseDesign({ ...colors, ...choices, ...SCREEN });

  if (!parsed.ok) throw new Error(`The ${theme} sample is wrong: ${parsed.message}`);

  return parsed.design;
}

const dayFrom = (days: number) => formatDay(SAMPLE_DAY + days);

/** The color of the tiles, so that their dots lie right on them. */
const TILE = { ground: "14171d" };
const COLORS = ["ffc24b", "4c8dff", "3ddc97", "ff7a90"];

/** Names with a first day, given in days from today, and a color each. */
const milestones = (names: readonly string[], days: readonly number[]) =>
  writeMilestones(
    names.map((name, i) => ({ name, from: dayFrom(days[i] ?? 0), color: COLORS[i] ?? "" })),
  );

/** The wallpapers on the front page. */
export const SAMPLES = {
  hero: sample("classic", { cal: "life", born: dayFrom(-SAMPLE_AGE_DAYS), sky: "1" }),
  life: sample("classic", { cal: "life", born: dayFrom(-SAMPLE_AGE_DAYS) }),
  year: sample("ocean", { cal: "year", group: "months" }),
  goal: sample("mint", {
    cal: "goal",
    title: SHOWCASE.goal,
    from: dayFrom(-60),
    to: dayFrom(73),
  }),
  wins: sample("classic", {
    ...TILE,
    cal: "goal",
    title: FEATURES.wins.goal,
    from: dayFrom(-88),
    to: dayFrom(31),
    track: "wins",
  }),
  distance: sample("classic", {
    ...TILE,
    cal: "goal",
    title: FEATURES.distance.goal,
    from: dayFrom(-88),
    to: dayFrom(31),
    track: "distance",
  }),
  night: sample("classic", { cal: "year", sky: "1", label: "0" }),
  chapters: sample("classic", {
    ...TILE,
    cal: "life",
    born: dayFrom(-SAMPLE_AGE_DAYS),
    chapters: milestones(
      FEATURES.chapters.names,
      [0, 5, 18, 26].map((age) => age * 365 - SAMPLE_AGE_DAYS),
    ),
  }),
  dates: sample("classic", {
    ...TILE,
    cal: "year",
    span: "quarter",
    dates: milestones(FEATURES.dates.names, [12, 33, 58]),
  }),
};
