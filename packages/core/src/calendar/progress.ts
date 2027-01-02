import { parseDay, periodOf, sameDayIn, yearOf, type TDay } from "./dates";
import { nextDate, parseMilestones } from "./milestones";
import type { TDesign } from "./design";
import { NO_RECORD } from "./record";
import { noteCaption } from "./notes";
import { WORDS, type IWords } from "../words/words";

const DAYS_PER_WEEK = 7;
const WEEKS_PER_ROW = 52;
/** How many days ahead a date that stands out is announced. */
const NOTICE = 14;

export interface IProgress {
  total: number;
  /** Marks already filled in. */
  lived: number;
  /** Index of today's mark, or undefined before the start and after the end. */
  current: number | undefined;
  /** The day of the first mark, when each one is a day. */
  first?: TDay;
  headline?: string;
  /** What is left, in the color of today's mark. */
  count?: string;
  /** How far along it is. */
  share?: string;
}

/** Several designs take turns, one each day. */
export function turnOf(designs: readonly TDesign[], today: TDay): TDesign | undefined {
  return designs[today % designs.length];
}

/** The day after a deadline still celebrates it. After that the wallpaper follows the year. */
export function activeDesign(design: TDesign, today: TDay): TDesign {
  if (design.cal !== "goal" || today <= (parseDay(design.to) ?? today) + 1) return design;

  const { title: _title, from: _from, to: _to, ...look } = design;

  return { ...look, cal: "year", span: "year", group: "whole" };
}

function span(total: number, position: number) {
  const isInside = position >= 0 && position < total;

  return {
    total,
    lived: Math.min(Math.max(position, 0), total),
    current: isInside ? position : undefined,
  };
}

/** Each birthday starts a new row of 52 marks. The 365th and 366th days join the last week. */
export function weekOfLife(born: TDay, today: TDay): number {
  const birthday = (age: number) => sameDayIn(born, yearOf(born) + age);
  const guess = yearOf(today) - yearOf(born);
  const age = birthday(guess) > today ? guess - 1 : guess;
  const week = Math.floor((today - birthday(age)) / DAYS_PER_WEEK);

  return age * WEEKS_PER_ROW + Math.min(week, WEEKS_PER_ROW - 1);
}

export function progressOf(design: TDesign, today: TDay, record = NO_RECORD): IProgress {
  const words = WORDS[design.lang];

  switch (design.cal) {
    case "life": {
      const total = design.years * WEEKS_PER_ROW;
      const week = weekOfLife(parseDay(design.born) ?? today, today);
      const progress = span(total, week);

      return progress.current === undefined
        ? { ...progress, count: words.weeks(progress.lived) }
        : {
            ...progress,
            ...chapterNow(design.chapters, today),
            share: words.percentOfLife((week + 1) / total, design.years),
          };
    }

    case "year": {
      const { first, next } = periodOf(design.span, today);
      const progress = span(next - first, today - first);
      const left = progress.total - progress.lived - 1;

      return {
        ...progress,
        first,
        count: left === 0 ? words.lastDay(design.span, yearOf(today)) : words.daysLeft(left),
        share: words.percent((progress.lived + 1) / progress.total),
        ...noteCaption(design, { first, today }, record),
        ...dateAhead(words, design.dates, today),
      };
    }

    case "goal": {
      const from = parseDay(design.from) ?? today;
      const to = parseDay(design.to) ?? today;
      const progress = span(to - from + 1, today - from);

      return {
        ...progress,
        first: from,
        headline: design.title,
        ...goalCaption(words, from, to, today),
        ...(today > from && today < to
          ? {
              ...noteCaption(design, { first: from, today }, record),
              ...dateAhead(words, design.dates, today),
            }
          : {}),
      };
    }
  }
}

/** The chapter of a life that today is in. */
function chapterNow(text: string, today: TDay): { count?: string } {
  const chapter = parseMilestones(text)?.findLast(({ from }) => from <= today);

  return chapter ? { count: chapter.name } : {};
}

function dateAhead(words: IWords, text: string, today: TDay): { share?: string } {
  const date = nextDate(text, today, NOTICE);

  return date ? { share: words.dateIn(date.name, date.days) } : {};
}

function goalCaption(words: IWords, from: TDay, to: TDay, today: TDay) {
  if (today < from) return { count: words.startsIn(from - today) };
  if (today === to) return { count: words.goalToday };
  if (today > to) return { count: words.goalReached };

  return {
    count: words.daysLeft(to - today),
    share: words.percent((today - from) / (to - from)),
  };
}
