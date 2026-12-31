import { parseColor, type IColor } from "../colors/colors";
import { designToQuery, type TDesign } from "../calendar/design";
import { fullestLayout, type ILayout, type IStrip } from "../drawing/layout";
import { stencilsFor } from "../drawing/marks";
import { stampMark, writePack, type TPackBand, type TSliceRef } from "./pack";
import { sliceOf, type TDeflate } from "../png/assemble";
import { filterRows } from "../png/sub-filter";

/** Feb 29 and day 366 come and go, so their bands also keep the bare photo. */
const LEAP_DAY_INDEX = 59;
const LAST_LEAP_INDEX = 365;

/** Compresses a cropped photo into the bands the Worker needs. `rgba` is `design.w` by `design.h`. */
export function bakePhoto(
  rgba: Uint8ClampedArray,
  design: TDesign,
  deflate: TDeflate,
): Uint8Array[] {
  const layout = fullestLayout(design);
  const stencils = stencilsFor(design, layout.pitch);
  const isTodaySeeThrough = design.now === "outline" || parseColor(design.today).alpha < 1;
  const body: Uint8Array[] = [];
  let size = 0;

  const store = (rgb: Uint8Array, height: number): TSliceRef => {
    const slice = sliceOf(filterRows(rgb, design.w, height), deflate);
    const ref = { at: size, length: slice.deflated.length, adler: slice.adler, crc: slice.crc };

    body.push(slice.deflated);
    size += slice.deflated.length;

    return ref;
  };

  const withMarks = (rgb: Uint8Array, strip: IStrip, color: IColor) => {
    const marked = rgb.slice();

    for (const { x } of strip.cells) {
      stampMark(marked, design.w, { x, y: 0 }, stencils.normal, layout.pitch, color);
    }

    return marked;
  };

  const bands = bandRows(layout, design.h).map(({ y, height, strip }): TPackBand => {
    const rgb = cropRows(rgba, design.w, y, height);

    if (!strip) return { y, height, plain: store(rgb, height) };

    return {
      y,
      height,
      ...(isTodaySeeThrough || hasLeapDay(design, strip) ? { plain: store(rgb, height) } : {}),
      lived: store(withMarks(rgb, strip, parseColor(design.lived)), height),
      ahead: store(withMarks(rgb, strip, parseColor(design.ahead)), height),
    };
  });

  return writePack(designToQuery(design).toString(), bands, body);
}

function hasLeapDay(design: TDesign, strip: IStrip): boolean {
  if (design.cal !== "year") return false;

  // Without month blocks only the last mark moves. With blocks, the end of the first quarter does.
  const leapEnds = { whole: [LAST_LEAP_INDEX], months: [LEAP_DAY_INDEX], quarters: [90] };

  return strip.cells.some((cell) => leapEnds[design.group].includes(cell.index));
}

interface IRows {
  y: number;
  height: number;
  strip?: IStrip;
}

function bandRows(layout: ILayout, height: number): IRows[] {
  const texts = [layout.headline, layout.caption, layout.note].filter((line) => line !== undefined);
  const strips = layout.strips.map((strip) => ({ y: strip.y, height: layout.pitch, strip }));
  const drawn: IRows[] = [...texts, ...strips].sort((a, b) => a.y - b.y);
  const rows: IRows[] = [];
  let y = 0;

  for (const row of drawn) {
    if (row.y > y) rows.push({ y, height: row.y - y });

    rows.push(row);
    y = row.y + row.height;
  }

  if (y < height) rows.push({ y, height: height - y });

  return rows;
}

function cropRows(rgba: Uint8ClampedArray, width: number, y: number, height: number): Uint8Array {
  const rgb = new Uint8Array(width * height * 3);
  const start = y * width * 4;

  for (let pixel = 0; pixel < width * height; pixel++) {
    rgb[pixel * 3] = rgba[start + pixel * 4] ?? 0;
    rgb[pixel * 3 + 1] = rgba[start + pixel * 4 + 1] ?? 0;
    rgb[pixel * 3 + 2] = rgba[start + pixel * 4 + 2] ?? 0;
  }

  return rgb;
}
