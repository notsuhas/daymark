import { addYears, formatDate, todayDate } from "@ui-sdk/react/date";

import { DATE } from "../../content/controls";

const OLDEST_AGE = 120;
const YEARS_AROUND = 50;
const USUAL_AGE = 30;

/** The visitor's own language, which decides whether the day or the month comes first. */
export const LOCALE = navigator.language;

export interface IDateRange {
  min: string;
  max: string;
  /** Where the calendar opens when there is no date yet. */
  start: string;
}

interface IBounds {
  min: string | undefined;
  max: string | undefined;
  isBirthday: boolean;
}

export function rangeOf(bounds: IBounds): IDateRange {
  const today = todayDate();
  const { isBirthday } = bounds;
  const min = bounds.min ?? addYears(today, isBirthday ? -OLDEST_AGE : -YEARS_AROUND);
  const max = bounds.max ?? (isBirthday ? today : addYears(today, YEARS_AROUND));
  const start = isBirthday ? `${Number(today.slice(0, 4)) - USUAL_AGE}-01-01` : today;

  return { min, max, start: start < min ? min : start > max ? max : start };
}

/** Reads a year typed with two digits, so 96 is 1996. Other short years stay as they are. */
export function fullYear(date: string, bounds: IBounds): string {
  if (!date.startsWith("00")) return date;

  const recent = `20${date.slice(2)}`;

  return recent > rangeOf(bounds).max ? `19${date.slice(2)}` : recent;
}

/** Says why a whole date can't be used, or nothing when it can. */
export function problemWith(date: string, bounds: IBounds): string | undefined {
  const { min, max } = rangeOf(bounds);
  const isOpenEnded = !bounds.isBirthday;

  if (!date) return undefined;
  if (date.startsWith("0")) return DATE.shortYear;
  if (date < min && !(isOpenEnded && !bounds.min)) {
    return DATE.tooEarly(formatDate(min, LOCALE, { dateStyle: "medium" }));
  }
  if (date > max && !(isOpenEnded && !bounds.max)) {
    return DATE.tooLate(formatDate(max, LOCALE, { dateStyle: "medium" }));
  }

  return undefined;
}
