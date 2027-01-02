import type { IDayRecord, TDay, TRecord } from "@daymark/core";

const DAYS = 400;
const LONGEST_RUN = 14;

/** A number from 0 to 1 that is always the same for a day. */
function luckOf(day: TDay): number {
  const mixed = Math.sin(day * 127.1) * 43_758.5453;

  return mixed - Math.floor(mixed);
}

/** Made-up days, so the preview shows what wins, losses and distances will look like. */
export function sampleRecord(today: TDay): TRecord {
  return new Map(
    Array.from({ length: DAYS }, (_, ago): [TDay, IDayRecord] => {
      const day = today - ago;
      const luck = luckOf(day);

      return [
        day,
        {
          result: luck < 0.7 ? "win" : luck < 0.92 ? "loss" : undefined,
          distance: luck < 0.55 ? Math.round(luck * LONGEST_RUN * 20) / 10 : undefined,
        },
      ];
    }),
  );
}
