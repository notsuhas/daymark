import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { activeDesign, progressOf } from "../calendar/progress";
import type { IQuote } from "../text/quotes";
import { paintText } from "../text/text";
import { labelsOf, type ILabel } from "./labels";
import { layoutOf } from "./layout";
import { paintStrip, PALETTE_OFFSET, segmentsOf, type ISegment } from "./marks";
import { stencilsFor } from "./stencils";

/** A slice of the wallpaper. Slices that look the same share one `pixels` array. */
export interface IBand {
  y: number;
  height: number;
  /** Palette indexes, one byte per pixel. Undefined when the slice is only ground. */
  pixels: Uint8Array | undefined;
}

/** What a wallpaper shows, before any pixels are drawn. */
interface IScene {
  labels: ILabel[];
  /** Strips with the same `key` look the same. */
  strips: { y: number; key: string; segments: ISegment[] }[];
  pitch: number;
}

export function sceneOf(original: TDesign, today: TDay, quote: IQuote | undefined): IScene {
  const design = activeDesign(original, today);
  const layout = layoutOf(design, today);
  const progress = progressOf(design, today);
  const { pitch } = layout;

  return {
    labels: labelsOf(design, today, layout, quote),
    strips: layout.strips.map((strip) => {
      const segments = segmentsOf(strip, progress, pitch);
      const key = segments.map(({ x, count, state }) => `${x}${state}${count}`).join();

      return { y: strip.y, key, segments };
    }),
    pitch,
  };
}

export function drawBands(design: TDesign, today: TDay, quote?: IQuote): IBand[] {
  const { labels, strips, pitch } = sceneOf(design, today, quote);
  const stencils = stencilsFor(pitch);
  const painted = new Map<string, Uint8Array>();
  const marks = strips.map(({ y, key, segments }): IBand => {
    const pixels = painted.get(key) ?? paintStrip(design.w, segments, stencils);

    painted.set(key, pixels);

    return { y, height: pitch, pixels };
  });
  const texts = labels.map((label): IBand => {
    const { y, height } = label.line;

    return { y, height, pixels: textPixels(label, design.w) };
  });

  return fillGaps([...texts, ...marks], design.h).map((band) => ({ pixels: undefined, ...band }));
}

function textPixels({ line, spans: [first, second] }: ILabel, width: number): Uint8Array {
  const pixels = new Uint8Array(width * line.height);
  const ink = paintText([first.text, second?.text], width, line);
  const offsets = [first, second ?? first].map(({ color }) => PALETTE_OFFSET[color]);

  for (let i = 0; i < ink.levels.length; i++) {
    const level = ink.levels[i] ?? 0;

    if (level === 0) continue;

    const row = ink.top + Math.floor(i / ink.width);
    const column = i % ink.width;

    pixels[row * width + ink.left + column] = (offsets[column < ink.split ? 0 : 1] ?? 0) + level;
  }

  return pixels;
}

interface IRows {
  y: number;
  height: number;
}

/** Sorts the drawn bands and adds plain ones, so together they cover the whole height. */
export function fillGaps<TBand extends IRows>(
  bands: readonly TBand[],
  height: number,
): (TBand | IRows)[] {
  const filled: (TBand | IRows)[] = [];
  let y = 0;

  for (const band of bands.toSorted((a, b) => a.y - b.y)) {
    if (band.y > y) filled.push({ y, height: band.y - y });

    filled.push(band);
    y = band.y + band.height;
  }

  if (y < height) filled.push({ y, height: height - y });

  return filled;
}
