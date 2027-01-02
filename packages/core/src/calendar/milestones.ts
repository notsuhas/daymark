import { GLYPHS } from "../text/glyphs.gen";
import { parseDay, sameDayIn, yearOf, type TDay } from "./dates";

export const MAX_MILESTONES = 7;
export const MAX_MILESTONE_NAME = 20;
const NEXT = ";";
const PART = "~";

/** A chapter of a life up to the start of the next one, or a date that comes back every year. */
interface IMilestone {
  name: string;
  from: TDay;
  color: string;
}

/** The text of each milestone, even while someone is still typing it. */
export function splitMilestones(text: string): { name: string; from: string; color: string }[] {
  if (!text) return [];

  return text.split(NEXT).map((entry) => {
    const [name = "", from = "", color = ""] = entry.split(PART);

    return { name, from, color };
  });
}

/** Reads `College~2014-08-01~4c8dff;First job~2018-07-01~3ddc97`, or undefined when it's wrong. */
export function parseMilestones(text: string): IMilestone[] | undefined {
  const entries = splitMilestones(text);

  if (entries.length > MAX_MILESTONES || writeMilestones(entries) !== text) return undefined;

  const milestones = entries.flatMap(({ name, from, color }): IMilestone[] => {
    const day = parseDay(from);
    const isNamed =
      name.trim() !== "" &&
      name.length <= MAX_MILESTONE_NAME &&
      Array.from(name).every((char) => char in GLYPHS);

    return isNamed && day !== undefined && /^[0-9a-f]{6}$/.test(color)
      ? [{ name, from: day, color }]
      : [];
  });

  return milestones.length === entries.length
    ? milestones.sort((a, b) => a.from - b.from)
    : undefined;
}

/** Leaves out the characters that separate milestones. */
export function milestoneName(text: string): string {
  return text.replaceAll(NEXT, "").replaceAll(PART, "");
}

export function writeMilestones(
  milestones: readonly { name: string; from: string; color: string }[],
): string {
  return milestones
    .map(({ name, from, color }) => [milestoneName(name), from, color].join(PART))
    .join(NEXT);
}

/** The place in the list of the milestone on each day, from `first` to `last`. */
export function datesBetween(text: string, first: TDay, last: TDay): ReadonlyMap<TDay, number> {
  const dates = parseMilestones(text) ?? [];
  const places = new Map<TDay, number>();

  for (let year = yearOf(first); dates.length > 0 && year <= yearOf(last); year++)
    for (const [place, { from }] of dates.entries()) places.set(sameDayIn(from, year), place);

  return places;
}

/** The first date from today on, if it comes within `patience` days. */
export function nextDate(text: string, today: TDay, patience: number) {
  const places = datesBetween(text, today, today + patience);

  for (let days = 0; days <= patience; days++) {
    const name = parseMilestones(text)?.[places.get(today + days) ?? -1]?.name;

    if (name) return { name, days };
  }

  return undefined;
}
