/** A calendar date as a count of days since 1970-01-01, free of time zones. */
export type TDay = number;

const MS_PER_DAY = 86_400_000;

export function parseDay(iso: string): TDay | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);

  if (!match) return undefined;

  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const isRealDate = new Date(ms).toISOString().startsWith(iso);

  return isRealDate ? ms / MS_PER_DAY : undefined;
}

export function formatDay(day: TDay): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

export function yearOf(day: TDay): number {
  return new Date(day * MS_PER_DAY).getUTCFullYear();
}

export function firstDayOfYear(year: number): TDay {
  return Date.UTC(year, 0, 1) / MS_PER_DAY;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

export function isTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone });

    return true;
  } catch {
    return false;
  }
}

/** The date a person in `timeZone` would write down at `now`. */
export function dayInTimeZone(now: Date, timeZone: string): TDay {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);

  return Date.UTC(read("year"), read("month") - 1, read("day")) / MS_PER_DAY;
}
