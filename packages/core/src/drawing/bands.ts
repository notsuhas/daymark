import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { activeDesign, progressOf } from "../calendar/progress";
import { NO_RECORD, type TRecord } from "../calendar/record";
import type { IQuote } from "../text/quotes";
import { paintText } from "../text/text";
import { INK } from "./inks";
import { labelsOf, type ILabel } from "./labels";
import { layoutOf } from "./layout";
import { paintStrip, segmentsOf, type ISegment } from "./marks";
import { skyOf, type ISky } from "./sky";
import { LEVELS, stencilsFor } from "./stencils";
import { stretchesOf } from "./stretches";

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
  sky: ISky | undefined;
}

/** What changes from one day to the next, apart from the date. */
export interface IDaily {
  quote?: IQuote | undefined;
  record?: TRecord | undefined;
}

export function sceneOf(original: TDesign, today: TDay, daily: IDaily): IScene {
  const { quote, record = NO_RECORD } = daily;
  const design = activeDesign(original, today);
  const layout = layoutOf(design, today);
  const stretches = stretchesOf(design, progressOf(design, today), record);
  const labels = labelsOf(design, today, layout, quote, record);
  const { pitch } = layout;
  const rows = [
    ...labels.map(({ line }) => ({ top: line.y, bottom: line.y + line.height })),
    ...layout.strips.map(({ y }) => ({ top: y, bottom: y + pitch })),
  ];
  const free = {
    top: Math.min(...rows.map(({ top }) => top)),
    bottom: Math.max(...rows.map(({ bottom }) => bottom)),
  };

  return {
    labels,
    strips: layout.strips.map((strip) => {
      const segments = segmentsOf(strip, stretches, pitch);
      const key = segments
        .map(({ x, count, ink, isToday }) => `${x}/${count}/${ink}${isToday ? "t" : ""}`)
        .join();

      return { y: strip.y, key, segments };
    }),
    pitch,
    sky: design.sky === "1" ? skyOf(design, today, free) : undefined,
  };
}

export function drawBands(design: TDesign, today: TDay, daily: IDaily = {}): IBand[] {
  const { labels, strips, pitch, sky } = sceneOf(design, today, daily);
  const stencils = stencilsFor(pitch);
  const painted = new Map<string, Uint8Array>();
  const marks = strips.map(({ y, key, segments }): IBand => {
    const pixels = painted.get(key) ?? paintStrip(design.w, segments, stencils);

    painted.set(key, pixels);

    return { y, height: pitch, pixels };
  });
  const dots = sky && stencilsFor(sky.pitch);
  const nights = (sky?.rows ?? []).flatMap(({ y, segments }): IBand[] =>
    dots ? [{ y, height: dots.pitch, pixels: paintStrip(design.w, segments, dots) }] : [],
  );
  const texts = labels.map((label): IBand => {
    const { y, height } = label.line;

    return { y, height, pixels: textPixels(label, design.w) };
  });

  return fillGaps([...texts, ...marks, ...nights], design.h).map((band) => ({
    pixels: undefined,
    ...band,
  }));
}

function textPixels({ line, spans: [first, second] }: ILabel, width: number): Uint8Array {
  const pixels = new Uint8Array(width * line.height);
  const ink = paintText([first.text, second?.text], width, line);
  const offsets = [first, second ?? first].map(({ color }) => INK[color] * LEVELS);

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
