import { designFromQuery, parseDay, renderFlat } from "@daymark/core";
import { constants, deflateRawSync } from "node:zlib";

/** Draws a wallpaper for a fixed day as a data: address, so a script gives the same picture again. */
export function sampleWallpaper(query: string, day: string): string {
  const parsed = designFromQuery(new URLSearchParams(query));
  const today = parseDay(day);

  if (!parsed.ok || today === undefined) throw new Error("The sample wallpaper is invalid");

  const png = renderFlat(parsed.design, today, (raw) =>
    deflateRawSync(raw, { finishFlush: constants.Z_FULL_FLUSH }),
  );

  return `data:image/png;base64,${Buffer.concat(png).toString("base64")}`;
}
