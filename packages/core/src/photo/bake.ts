import { parseColor, type IColor } from "../colors/colors";
import { designToQuery, type TDesign } from "../calendar/design";
import type { IStrip } from "../drawing/layout";
import { stencilsFor } from "../drawing/stencils";
import { stampMark, stampText } from "./stamp";
import { writePack, type TPackBand, type TSliceRef } from "./format";
import { sliceOf, type TDeflate } from "../png/assemble";
import { filterRows } from "../png/sub-filter";
import { needsPlain, photoLayouts } from "./rows";

/** Compresses a cropped photo into the bands the Worker needs. */
export function bakePhoto(
  rgba: Uint8ClampedArray,
  design: TDesign,
  deflate: TDeflate,
): Uint8Array[] {
  const body: Uint8Array[] = [];
  const gaps = new Map<string, TSliceRef>();
  let size = 0;

  const store = (rgb: Uint8Array, height: number, raw = false): TSliceRef => {
    const slice = raw
      ? { deflated: rgb, adler: 0, crc: 0 }
      : sliceOf(filterRows(rgb, design.w, height), { deflate });
    const ref = { at: size, length: slice.deflated.length, adler: slice.adler, crc: slice.crc };

    body.push(slice.deflated);
    size += slice.deflated.length;

    return ref;
  };

  const bands = photoLayouts(design).flatMap(({ look, layout, bands: rows }) => {
    const stencils = stencilsFor(look, layout.pitch);
    const withMarks = (rgb: Uint8Array, strip: IStrip, color: IColor) => {
      const marked = rgb.slice();

      for (const { x } of strip.cells) {
        stampMark(
          { bytes: marked, stride: design.w * 3 },
          x * 3,
          stencils.normal,
          layout.pitch,
          color,
        );
      }

      return marked;
    };

    return rows.map(({ y, height, strip, text }): TPackBand => {
      const key = `${y}/${height}`;
      const gap = gaps.get(key);

      if (gap && !strip && !text) return { y, height, plain: gap };

      const rgb = cropRows(rgba, design.w, y, height);

      if (!strip) {
        if (look.cal === "goal" && layout.headline?.y === y) {
          stampText(rgb, look, { line: layout.headline, text: look.title });

          return { y, height, plain: store(rgb, height) };
        }

        const plain = store(rgb, height, text);

        if (!text) gaps.set(key, plain);

        return { y, height, plain };
      }

      return {
        y,
        height,
        ...(needsPlain(look, strip, height)
          ? { plain: store(rgb, height, look.now === "filled" && look.today.length === 6) }
          : {}),
        lived: store(withMarks(rgb, strip, parseColor(design.lived)), height),
        ahead: store(withMarks(rgb, strip, parseColor(design.ahead)), height),
      };
    });
  });

  return writePack(designToQuery(design).toString(), bands, body);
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
