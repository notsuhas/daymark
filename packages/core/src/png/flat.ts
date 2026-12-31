import { drawBands } from "../drawing/bands";
import { parseColor } from "../colors/colors";
import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import type { IQuote } from "../text/quotes";
import { LEVELS } from "../drawing/stencils";
import { assemblePng, sliceOf, type ISlice, type TDeflate } from "./assemble";

const BLANK_ROWS = 32;

/** Ground first, then the steps from the ground to each color, in PALETTE_OFFSET order. */
export function paletteOf(design: TDesign): Uint8Array {
  const { rgb: ground } = parseColor(design.ground);
  const colors = [design.lived, design.today, design.ahead, design.ink ?? design.lived];
  const steps = colors
    .map(parseColor)
    .flatMap(({ rgb, alpha }) =>
      Array.from({ length: LEVELS }, (_, level) =>
        ground.map((from, i) => from + ((rgb[i] ?? 0) - from) * alpha * ((level + 1) / LEVELS)),
      ),
    );

  return Uint8Array.from([ground, ...steps].flat(), Math.round);
}

/** Adds the zero filter byte that starts each PNG row. */
function toRows(pixels: Uint8Array, width: number, height: number): Uint8Array {
  const rows = new Uint8Array((width + 1) * height);

  for (let y = 0; y < height; y++) {
    rows.set(pixels.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  }

  return rows;
}

/** Draws a wallpaper anywhere. The Worker uses the faster kernel, which draws the same picture. */
export function renderFlat(
  design: TDesign,
  today: TDay,
  deflate: TDeflate,
  quote?: IQuote,
): Uint8Array[] {
  const rowBytes = design.w + 1;
  const drawn = new Map<Uint8Array, ISlice>();
  const blanks = new Map<number, ISlice>();
  const slices: ISlice[] = [];

  const blank = (rows: number) => {
    const slice = blanks.get(rows) ?? sliceOf(new Uint8Array(rowBytes * rows), deflate);

    blanks.set(rows, slice);

    return slice;
  };

  for (const { pixels, height } of drawBands(design, today, quote)) {
    if (pixels) {
      const slice = drawn.get(pixels) ?? sliceOf(toRows(pixels, design.w, height), deflate);

      drawn.set(pixels, slice);
      slices.push(slice);
      continue;
    }

    for (let rows = height; rows > 0; rows -= BLANK_ROWS) {
      slices.push(blank(Math.min(rows, BLANK_ROWS)));
    }
  }

  const palette = paletteOf(design);

  return assemblePng({ width: design.w, height: design.h, colorType: 3, palette }, slices);
}
