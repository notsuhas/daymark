import { parseColor } from "../colors/colors";
import { designToQuery, type TDesign } from "../calendar/design";
import type { IStrip } from "../drawing/layout";
import { stencilsFor } from "../drawing/stencils";
import { sliceOf, type ISlice, type TDeflate } from "../png/assemble";
import { storedLength, storeRows } from "../png/stored";
import { filterRows, plainRows } from "../png/sub-filter";
import { writePack } from "./format";
import { isFiltered, planOf, type IBand, type ILook } from "./plan";
import { stampMark, stampText } from "./stamp";

/** Turns a cropped photo into the file that the Worker draws each day's wallpaper from. */
export function bakePhoto(
  rgba: Uint8ClampedArray,
  design: TDesign,
  deflate: TDeflate,
): Uint8Array[] {
  const { looks, chunks } = planOf(design);
  const slices: ISlice[] = [];

  for (const look of looks) {
    for (const band of look.bands) {
      // Both looks of a goal share some of the bare photo.
      if (slices[band.first]) continue;

      const { height } = band;
      const { isStored = false } = chunks[band.first] ?? {};
      const isPlain = isStored || (band.kind === "strip" && !isFiltered(height));
      const versions = versionsOf(cropRows(rgba, design.w, band.y, height), look, band);

      for (const [i, rgb] of versions.entries()) {
        const rows = (isPlain ? plainRows : filterRows)(rgb, design.w, height);
        const pack = isStored ? (raw: Uint8Array) => storedRows(raw, design.w * 3 + 1) : deflate;

        slices[band.first + i * band.step] = sliceOf(rows, pack);
      }
    }
  }

  return writePack(designToQuery(design).toString(), slices);
}

/** The pictures to store for a band, in the order that the plan counts them. */
function versionsOf(bare: Uint8Array, look: ILook, { kind, strip }: IBand): Uint8Array[] {
  const { design, layout } = look;

  if (kind === "headline" && layout.headline && design.cal === "goal")
    stampText(bare, design, { line: layout.headline, text: design.title });

  if (!strip) return [bare];

  const { normal } = stencilsFor(design, layout.pitch);
  const withMarks = ({ runs }: IStrip, livedRuns: number) => {
    const bytes = bare.slice();

    for (const [i, { x, count }] of runs.entries()) {
      const color = parseColor(i < livedRuns ? design.lived : design.ahead);

      for (let mark = 0; mark < count; mark++) {
        const at = (x + mark * layout.pitch) * 3;

        stampMark({ bytes, stride: design.w * 3 }, at, normal, layout.pitch, color);
      }
    }

    return bytes;
  };
  const marked = (strip.isShared ? [strip.leap] : [strip.leap, strip.common]).flatMap((part) =>
    Array.from({ length: part.runs.length + 1 }, (_, i) => withMarks(part, i)),
  );

  return strip.hasBare ? [...marked, bare] : marked;
}

function storedRows(raw: Uint8Array, stride: number): Uint8Array {
  const data = new Uint8Array(storedLength(raw.length, stride));

  storeRows(raw, stride, data);

  return data;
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
