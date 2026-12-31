import { z } from "zod";

import type { TDay } from "../calendar/dates";
import { parseColor, type IColor } from "../colors/colors";
import { designFromQuery, type TDesign } from "../calendar/design";
import { labelsOf, type ILabel } from "../drawing/labels";
import { fullestLayout, layoutOf, type IStrip } from "../drawing/layout";
import { LEVELS, stateOf, stencilsFor, type TMarkState } from "../drawing/marks";
import { assemblePng, sliceOf, type ISlice, type TDeflate } from "../png/assemble";
import { progressOf } from "../calendar/progress";
import { filterRows, unfilterRows } from "../png/sub-filter";
import { paintText } from "../text/text";

/**
 * A photo wallpaper, compressed in the browser as horizontal bands. A band of marks is stored fully
 * lived and fully ahead, so the Worker only redraws the band that holds today's mark and the text.
 */
const MAGIC = 0x444d4b31;
const PREFIX_BYTES = 8;
const MAX_HEADER_BYTES = 200_000;

const count = z.number().int().nonnegative();
const sliceRef = z.object({ at: count, length: count, adler: count, crc: count });
const band = z.object({
  y: count,
  height: z.number().int().positive(),
  plain: sliceRef.optional(),
  lived: sliceRef.optional(),
  ahead: sliceRef.optional(),
});
const packHeader = z.object({ query: z.string().max(1000), bands: z.array(band).max(1000) });

export type TPackBand = z.output<typeof band>;
export type TSliceRef = z.output<typeof sliceRef>;

export interface IPack {
  design: TDesign;
  bands: TPackBand[];
  body: Uint8Array;
}

export function writePack(query: string, bands: TPackBand[], body: Uint8Array[]): Uint8Array[] {
  const header = new TextEncoder().encode(JSON.stringify({ query, bands }));
  const prefix = new DataView(new ArrayBuffer(PREFIX_BYTES));

  prefix.setUint32(0, MAGIC);
  prefix.setUint32(4, header.length);

  return [new Uint8Array(prefix.buffer), header, ...body];
}

/** Returns undefined for anything that isn't a complete pack that matches its own design. */
export function readPack(buffer: ArrayBuffer): IPack | undefined {
  if (buffer.byteLength < PREFIX_BYTES) return undefined;

  const prefix = new DataView(buffer);
  const headerLength = prefix.getUint32(4);
  const bodyStart = PREFIX_BYTES + headerLength;

  if (prefix.getUint32(0) !== MAGIC || headerLength > MAX_HEADER_BYTES) return undefined;
  if (bodyStart > buffer.byteLength) return undefined;

  const header = packHeader.safeParse(readJson(new Uint8Array(buffer, PREFIX_BYTES, headerLength)));

  if (!header.success) return undefined;

  const parsed = designFromQuery(new URLSearchParams(header.data.query));
  const body = new Uint8Array(buffer, bodyStart);

  if (!parsed.ok || !isComplete(parsed.design, header.data.bands, body.length)) return undefined;

  return { design: parsed.design, bands: header.data.bands, body };
}

function readJson(bytes: Uint8Array): unknown {
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return undefined;
  }
}

function isComplete(design: TDesign, bands: readonly TPackBand[], bodyLength: number): boolean {
  const layout = fullestLayout(design);
  const stripRows = new Set(layout.strips.map((strip) => strip.y));
  let y = 0;

  for (const { y: top, height, plain, lived, ahead } of bands) {
    const isStrip = stripRows.delete(top);
    const refs = [plain, lived, ahead].filter((ref) => ref !== undefined);

    if (top !== y || (isStrip ? !lived || !ahead || height !== layout.pitch : !plain)) return false;
    if (refs.some((ref) => ref.at + ref.length > bodyLength)) return false;

    y += height;
  }

  return y === design.h && stripRows.size === 0;
}

export interface ICodec {
  deflate: TDeflate;
  inflate: (deflated: Uint8Array) => Uint8Array;
}

export function composePhoto(pack: IPack, today: TDay, codec: ICodec): Uint8Array[] {
  const { design, bands } = pack;
  const layout = layoutOf(design, today);
  const progress = progressOf(design, today);
  const strips = new Map(layout.strips.map((strip) => [strip.y, strip]));
  const labels = new Map(labelsOf(design, today, layout).map((label) => [label.line.y, label]));

  const slices = bands.map((stored): ISlice => {
    const strip = strips.get(stored.y);
    const label = labels.get(stored.y);

    if (strip) {
      const states = strip.cells.map((cell) => stateOf(cell.index, progress));

      return composeStrip(pack, stored, strip, states, codec);
    }

    if (label) return composeText(pack, stored, label, codec);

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
  strip: IStrip,
  states: readonly TMarkState[],
  codec: ICodec,
): ISlice {
  const isWhole = strip.cells.length === fullestCellCount(pack.design, stored.y);
  const [first] = states;

  if (isWhole && first && first !== "today" && states.every((state) => state === first)) {
    return storedSlice(pack, stored, stored[first]);
  }

  const { w: width } = pack.design;
  const todayColor = parseColor(pack.design.today);
  const { height } = stored;
  const open = (ref: TSliceRef | undefined) =>
    unfilterRows(codec.inflate(storedSlice(pack, stored, ref).deflated), width, height);
  const ahead = open(stored.ahead);
  const lived = open(stored.lived);
  const rgb = stored.plain ? open(stored.plain) : ahead.slice();
  const stencils = stencilsFor(pack.design, height);

  strip.cells.forEach((cell, i) => {
    const isToday = states[i] === "today";
    const source = states[i] === "ahead" ? ahead : lived;

    // A see-through mark for today needs the bare photo behind it.
    for (let y = 0; y < height && !(isToday && stored.plain); y++) {
      const from = (y * width + cell.x) * 3;

      rgb.set(source.subarray(from, from + height * 3), from);
    }

    if (isToday) {
      stampMark(rgb, width, { x: cell.x, y: 0 }, stencils.today, height, todayColor);
    }
  });

  return sliceOf(filterRows(rgb, width, height), codec.deflate);
}

function fullestCellCount(design: TDesign, y: number): number | undefined {
  return fullestLayout(design).strips.find((strip) => strip.y === y)?.cells.length;
}

export function stampMark(
  rgb: Uint8Array,
  width: number,
  at: { x: number; y: number },
  shape: Uint8Array,
  pitch: number,
  color: IColor,
) {
  for (let y = 0; y < pitch; y++) {
    for (let x = 0; x < pitch; x++) {
      blend(rgb, ((at.y + y) * width + at.x + x) * 3, color, (shape[y * pitch + x] ?? 0) / LEVELS);
    }
  }
}

function composeText(
  pack: IPack,
  stored: TPackBand,
  { line, text }: ILabel,
  codec: ICodec,
): ISlice {
  const { w: width, lived, ink } = pack.design;
  const plain = storedSlice(pack, stored, stored.plain);
  const rgb = unfilterRows(codec.inflate(plain.deflated), width, stored.height);
  const color = parseColor(ink ?? lived);

  paintText(text, width, line).forEach((cover, i) => blend(rgb, i * 3, color, cover));

  return sliceOf(filterRows(rgb, width, stored.height), codec.deflate);
}

function blend(rgb: Uint8Array, at: number, { rgb: color, alpha }: IColor, cover: number) {
  if (cover === 0) return;

  for (let channel = 0; channel < 3; channel++) {
    const under = rgb[at + channel] ?? 0;

    rgb[at + channel] = Math.round(under + ((color[channel] ?? 0) - under) * cover * alpha);
  }
}
