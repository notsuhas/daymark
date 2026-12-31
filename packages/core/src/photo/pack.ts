import type { TDay } from "../calendar/dates";
import { parseColor, type IColor } from "../colors/colors";
import { labelsOf, type ILabel } from "../drawing/labels";
import { countOf, layoutOf } from "../drawing/layout";
import { segmentsOf, stencilFor, type ISegment } from "../drawing/marks";
import { stencilsFor, type IStencil } from "../drawing/stencils";
import { assemblePng, sliceOf, type ICompressor, type ISlice } from "../png/assemble";
import { activeDesign, progressOf } from "../calendar/progress";
import { unfilterRows, plainRows } from "../png/sub-filter";
import type { IPack, TPackBand, TSliceRef } from "./format";
import { stampMark, stampText } from "./stamp";

export { readPack } from "./format";

export interface ICodec extends ICompressor {
  inflate: (deflated: Uint8Array, length: number) => Uint8Array;
}

export function composePhoto(pack: IPack, today: TDay, codec: ICodec): Uint8Array[] {
  const design = activeDesign(pack.design, today);
  const followUp = design !== pack.design;
  const bands = followUp ? pack.year : pack.bands;
  const counts = pack.counts[followUp ? 1 : 0];
  const layout = layoutOf(design, today);
  const progress = progressOf(design, today);
  const strips = new Map(layout.strips.map((strip) => [strip.y, strip]));
  const labels = new Map(labelsOf(design, today, layout).map((label) => [label.line.y, label]));

  const slices = bands.map((stored): ISlice => {
    const strip = strips.get(stored.y);
    const label = labels.get(stored.y);

    if (strip) {
      const segments = segmentsOf(strip, progress, layout.pitch);
      const isWhole = countOf(strip) === counts?.get(stored.y);

      return composeStrip(pack, stored, segments, codec, isWhole);
    }

    if (label && label.line !== layout.headline) return composeText(pack, stored, label, codec);

    return storedSlice(pack, stored, stored.plain);
  });

  return assemblePng({ width: design.w, height: design.h, colorType: 2 }, slices);
}

function storedSlice(pack: IPack, stored: TPackBand, ref: TSliceRef | undefined): ISlice {
  if (!ref) throw new Error("A checked photo pack is missing a band");

  return {
    deflated: pack.body.subarray(ref.at, ref.at + ref.length),
    rawLength: stored.height * (pack.design.w * 3 + 1),
    adler: ref.adler,
    crc: ref.crc,
  };
}

function composeStrip(
  pack: IPack,
  stored: TPackBand,
  segments: readonly ISegment[],
  codec: ICodec,
  isWhole: boolean,
): ISlice {
  const state = segments[0]?.state;

  if (isWhole && state && state !== "today" && segments.every((part) => part.state === state)) {
    return storedSlice(pack, stored, stored[state]);
  }

  const { design } = pack;
  const { w: width } = design;
  const { height } = stored;
  const stencils = stencilsFor(design, height);
  const inflate = (ref: TSliceRef | undefined) =>
    codec.inflate(storedSlice(pack, stored, ref).deflated, (width * 3 + 1) * height);

  // A bare band is cheaper to stamp once than decoding three different versions.
  if (stored.plain) {
    const rgb =
      stored.plain.adler === 0 && stored.plain.crc === 0
        ? new Uint8Array(storedSlice(pack, stored, stored.plain).deflated)
        : unfilterRows(inflate(stored.plain), width, height);

    for (const { x, count, state } of segments) {
      const color = parseColor(design[state]);
      const shape = stencilFor(state, stencils);

      for (let i = 0; i < count; i++) {
        stampMark({ bytes: rgb, stride: width * 3 }, (x + i * height) * 3, shape, height, color);
      }
    }

    return sliceOf(plainRows(rgb, width, height), codec);
  }

  const rows = inflate(stored.ahead);
  const lived = segments.some(({ state }) => state === "lived") ? inflate(stored.lived) : undefined;

  for (const { x, count, state } of segments) {
    if (state === "lived" && lived) copyMarks(rows, lived, width, x, count * height);
  }

  const today = segments.find(({ state }) => state === "today");

  if (today) stampFiltered(rows, width, today.x, stencils.today, height, parseColor(design.today));

  return sliceOf(rows, codec);
}

/**
 * Moves columns between two versions of a band without undoing their filter. Marks never touch the
 * edge of their cell, so the pixels on both sides of a cut are the same bare photo.
 */
function copyMarks(to: Uint8Array, from: Uint8Array, width: number, x: number, columns: number) {
  const stride = width * 3 + 1;

  for (let at = 1 + x * 3; at < to.length; at += stride) {
    to.set(from.subarray(at, at + columns * 3), at);
  }
}

/** Draws a mark over filtered rows, which only needs the colors inside its own cell. */
function stampFiltered(
  rows: Uint8Array,
  width: number,
  x: number,
  shape: IStencil,
  pitch: number,
  color: IColor,
) {
  const stride = width * 3 + 1;
  // One pixel more, because the filter stores each pixel as a step from the one before it.
  const columns = Math.min(pitch + 1, width - x);
  const cell = new Uint8Array(columns * 3 * pitch);
  const before = new Uint8Array(3 * pitch);

  for (let y = 0; y < pitch; y++) {
    const start = y * stride + 1;
    const end = start + x * 3;
    let red = 0;
    let green = 0;
    let blue = 0;

    for (let at = start; at < end; at += 3) {
      red += rows[at] ?? 0;
      green += rows[at + 1] ?? 0;
      blue += rows[at + 2] ?? 0;
    }

    before[y * 3] = red;
    before[y * 3 + 1] = green;
    before[y * 3 + 2] = blue;

    for (let i = 0; i < columns * 3; i += 3) {
      const to = y * columns * 3 + i;

      cell[to] = red += rows[end + i] ?? 0;
      cell[to + 1] = green += rows[end + i + 1] ?? 0;
      cell[to + 2] = blue += rows[end + i + 2] ?? 0;
    }
  }

  stampMark({ bytes: cell, stride: columns * 3 }, 0, shape, pitch, color);

  for (let y = 0; y < pitch; y++) {
    const from = y * columns * 3;
    const to = y * stride + 1 + x * 3;

    for (let i = 0; i < columns * 3; i++) {
      const left = i < 3 ? (before[y * 3 + i] ?? 0) : (cell[from + i - 3] ?? 0);

      rows[to + i] = (cell[from + i] ?? 0) - left;
    }
  }
}

function composeText(
  pack: IPack,
  stored: TPackBand,
  { line, text }: ILabel,
  codec: ICodec,
): ISlice {
  const { w: width } = pack.design;
  const plain = storedSlice(pack, stored, stored.plain);
  const rgb = new Uint8Array(plain.deflated);

  stampText(rgb, pack.design, { line, text });

  return sliceOf(plainRows(rgb, width, stored.height), codec);
}
