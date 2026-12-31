import { firstDayOfYear, parseDay, yearOf, type TDay } from "./dates";
import type { TDesign } from "./design";

const DAYS_PER_WEEK = 7;
const WEEKS_PER_ROW = 52;

export interface IProgress {
  total: number;
  /** Marks already filled in. */
  lived: number;
  /** Index of today's mark, or undefined before the start and after the end. */
  current: number | undefined;
  headline: string | undefined;
  caption: string;
}

/** The day after a deadline still celebrates it. After that the wallpaper follows the year. */
export function activeDesign(design: TDesign, today: TDay): TDesign {
  if (design.cal !== "goal" || today <= (parseDay(design.to) ?? today) + 1) return design;

  const { title: _title, from: _from, to: _to, ...look } = design;

  return { ...look, cal: "year", group: "whole" };
}

const plural = (count: number, unit: string) =>
  `${count.toLocaleString("en-US")} ${unit}${count === 1 ? "" : "s"}`;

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
  const birth = new Date(born * 86_400_000);
  const birthday = (age: number) =>
    Date.UTC(birth.getUTCFullYear() + age, birth.getUTCMonth(), birth.getUTCDate()) / 86_400_000;
  const guess = yearOf(today) - birth.getUTCFullYear();
  const age = birthday(guess) > today ? guess - 1 : guess;
  const week = Math.floor((today - birthday(age)) / DAYS_PER_WEEK);

  return age * WEEKS_PER_ROW + Math.min(week, WEEKS_PER_ROW - 1);
}

export function progressOf(design: TDesign, today: TDay): IProgress {
  switch (design.cal) {
    case "life": {
      const total = design.years * WEEKS_PER_ROW;
      const week = weekOfLife(parseDay(design.born) ?? today, today);
      const progress = span(total, week);
      const caption =
        progress.current === undefined
          ? plural(progress.lived, "week")
          : `Week ${(week + 1).toLocaleString("en-US")} of ${total.toLocaleString("en-US")}`;

      return { ...progress, headline: undefined, caption };
    }

    case "year": {
      const year = yearOf(today);
      const first = firstDayOfYear(year);
      const progress = span(firstDayOfYear(year + 1) - first, today - first);
      const left = progress.total - progress.lived - 1;
      const caption = left === 0 ? `Last day of ${year}` : `${plural(left, "day")} left in ${year}`;

      return { ...progress, headline: undefined, caption };
    }

    case "goal": {
      const from = parseDay(design.from) ?? today;
      const to = parseDay(design.to) ?? today;
      const progress = span(to - from + 1, today - from);

      return { ...progress, headline: design.title, caption: goalCaption(from, to, today) };
    }
  }
}

function goalCaption(from: TDay, to: TDay, today: TDay): string {
  if (today < from) return `Starts in ${plural(from - today, "day")}`;
  if (today === to) return "Today is the day";
  if (today > to) return "You made it";

  return `${plural(to - today, "day")} to go`;
}
