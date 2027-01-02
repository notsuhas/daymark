import { datesBetween, parseMilestones } from "../calendar/milestones";
import { parseDay, type TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { weekOfLife, type IProgress } from "../calendar/progress";
import { distanceSteps, firstResult, type TRecord } from "../calendar/record";
import { INK } from "./inks";

/** Marks that follow each other and look the same, up to but not including `until`. */
export interface IStretch {
  until: number;
  ink: number;
  isToday: boolean;
}

/** The look of every mark of a calendar, in order. */
export function stretchesOf(design: TDesign, progress: IProgress, record: TRecord): IStretch[] {
  const stretches: IStretch[] = [];
  const { lived, current } = progress;

  const add = (until: number, ink: number, isToday = false) => {
    const last = stretches.at(-1);

    if (until <= (last?.until ?? 0)) return;
    if (last && last.ink === ink && last.isToday === isToday) last.until = until;
    else stretches.push({ until, ink, isToday });
  };

  if (design.cal === "life") {
    addChapters(design.born, design.chapters, lived, add);
  } else {
    const { first = 0, total } = progress;
    const inkOf = noteInk(design, progress, record);
    const dates = datesBetween(design.dates, first, first + total - 1);
    const dateInk = (index: number) => {
      const place = dates.get(first + index);

      return place === undefined ? undefined : INK.milestone + place;
    };

    for (let i = 0; i < total; i++) {
      const isToday = i === current;
      const plain = i < lived ? INK.quiet : INK.ahead;

      add(i + 1, inkOf?.(i) ?? dateInk(i) ?? (isToday ? INK.today : plain), isToday);
    }
  }

  if (current !== undefined) add(current + 1, INK.today, true);

  add(Number.POSITIVE_INFINITY, INK.ahead);

  return stretches;
}

function addChapters(
  born: string,
  text: string,
  lived: number,
  add: (until: number, ink: number) => void,
) {
  const birth = parseDay(born) ?? 0;
  let ink: number = INK.lived;

  for (const [i, { from }] of (parseMilestones(text) ?? []).entries()) {
    add(Math.min(from > birth ? weekOfLife(birth, from) : 0, lived), ink);
    ink = INK.milestone + i;
  }

  add(lived, ink);
}

/** The color of a day's note, or undefined for a day without one. */
function noteInk(design: TDesign, { first = 0, total, lived }: IProgress, record: TRecord) {
  if (design.track === "none") return undefined;

  if (design.track === "distance") {
    const stepOf = distanceSteps(record, first, first + total - 1);

    return (index: number) => {
      const step = stepOf(first + index);

      return step === undefined ? undefined : INK.distance + step;
    };
  }

  // A goal is a promise for every day, so a day without a note counts as missed.
  const promised: TDay =
    design.cal === "goal" ? firstResult(record, first) : Number.POSITIVE_INFINITY;

  return (index: number) => {
    const day = first + index;
    const result = record.get(day)?.result;

    if (result) return result === "win" ? INK.win : INK.loss;

    return index < lived && day >= promised ? INK.loss : undefined;
  };
}
