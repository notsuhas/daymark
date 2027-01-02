import { parseDay, type TDay } from "./dates";

/** What a person noted about one day. */
export interface IDayRecord {
  result?: "win" | "loss" | undefined;
  /** In kilometers. */
  distance?: number | undefined;
}

export type TRecord = ReadonlyMap<TDay, IDayRecord>;

export const NO_RECORD: TRecord = new Map();
/** How many levels of brightness distances have. */
export const DISTANCE_STEPS = 4;

/** The first win or loss from a day on. Nothing before it counts as missed. */
export function firstResult(record: TRecord, from: TDay): TDay {
  let first = Number.POSITIVE_INFINITY;

  for (const [day, { result }] of record) if (result && day >= from && day < first) first = day;

  return first;
}

/** Adds up the days from `from` to `to`, with both included. */
export function countRecord(record: TRecord, from: TDay, to: TDay) {
  const sum = { wins: 0, losses: 0, distance: 0 };

  for (const [day, { result, distance = 0 }] of record) {
    if (day < from || day > to) continue;
    if (result === "win") sum.wins++;
    if (result === "loss") sum.losses++;

    sum.distance += distance;
  }

  return sum;
}

/**
 * Ranks the distances from `from` to `to` against each other, so one very long day doesn't dim the
 * rest. The result gives a day's step from 0, or undefined when nothing was covered.
 */
export function distanceSteps(record: TRecord, from: TDay, to: TDay) {
  const sorted = [...record]
    .flatMap(([day, { distance = 0 }]) =>
      day >= from && day <= to && distance > 0 ? distance : [],
    )
    .sort((a, b) => a - b);
  const steps = new Map(
    sorted.map((distance, rank) => [
      distance,
      Math.ceil(((rank + 1) / sorted.length) * DISTANCE_STEPS) - 1,
    ]),
  );

  return (day: TDay): number | undefined => steps.get(record.get(day)?.distance ?? 0);
}

/** Reads notes saved under dates such as 2027-01-02. */
export function readRecord(days: Readonly<Record<string, IDayRecord>>): TRecord {
  return new Map(
    Object.entries(days).flatMap(([date, note]) => {
      const day = parseDay(date);

      return day === undefined ? [] : [[day, note]];
    }),
  );
}
