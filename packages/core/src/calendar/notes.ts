import { WORDS } from "../words/words";
import type { TDay } from "./dates";
import type { TDesign } from "./design";
import { countRecord, firstResult, type TRecord } from "./record";

const MILES_PER_KM = 0.621371;

interface ICaption {
  count?: string;
  share?: string;
}

/** Sums up what was noted since the first day. Without any notes, the usual caption stays. */
export function noteCaption(
  design: TDesign,
  { first, today }: { first: TDay; today: TDay },
  record: TRecord,
): ICaption {
  const words = WORDS[design.lang];
  const { wins, losses, distance } = countRecord(record, first, today);

  if (design.track === "distance" && distance > 0) {
    const inUnit = (km: number) =>
      words.distance(km * (design.unit === "mi" ? MILES_PER_KM : 1), design.unit);
    const yesterday = record.get(today - 1)?.distance;

    return {
      count: inUnit(distance),
      ...(yesterday ? { share: words.yesterday(inUnit(yesterday)) } : {}),
    };
  }

  if (design.track !== "wins" || wins + losses === 0) return {};
  if (design.cal !== "goal") return { count: words.wins(wins), share: words.losses(losses) };

  const start = firstResult(record, first);
  // Today only counts once it has a note.
  const days = today - start + (record.get(today)?.result ? 1 : 0);

  return { share: words.kept(wins, days) };
}
