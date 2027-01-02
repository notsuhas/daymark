import { parseMilestones } from "../calendar/milestones";
import type { TDesign } from "../calendar/design";
import { DISTANCE_STEPS } from "../calendar/record";
import { parseColor } from "../colors/colors";

/** How strong a past day without a note is. Days of rest stay darker than the shortest distance. */
const QUIET = { none: 1, wins: 0.38, distance: 0.2 };
const DISTANCES = [0.35, 0.55, 0.78, 1];
const SKY = [0.07, 0.13, 0.22];

/** The place of each color in the palette. Milestones come last, in order. */
export const INK = {
  lived: 0,
  today: 1,
  ahead: 2,
  ink: 3,
  quiet: 4,
  win: 5,
  loss: 6,
  distance: 7,
  sky: 7 + DISTANCE_STEPS,
  milestone: 7 + DISTANCE_STEPS + SKY.length,
} as const;

function faded(hex: string, share: number): string {
  const alpha = Math.round(parseColor(hex).alpha * share * 255);

  return hex.slice(0, 6) + alpha.toString(16).padStart(2, "0");
}

/** Every color a wallpaper can use, in the order of INK. */
export function inksOf(design: TDesign): string[] {
  const { lived, today, ahead, ink, win, loss } = design;
  const milestones = parseMilestones(design.cal === "life" ? design.chapters : design.dates) ?? [];

  return [
    lived,
    today,
    ahead,
    ink,
    faded(lived, QUIET[design.track]),
    win,
    loss,
    ...DISTANCES.map((share) => faded(today, share)),
    ...SKY.map((share) => faded(lived, share)),
    ...milestones.map(({ color }) => color),
  ];
}
