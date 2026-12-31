import type { TDesign } from "../calendar/design";
import type { TDay } from "../calendar/dates";
import { parseColor, type IColor } from "../colors/colors";
import { labelsOf, type ILabel } from "../drawing/labels";
import { layoutOf, type IStrip } from "../drawing/layout";
import { LEVELS, stateOf, stencilsFor, type TMarkState } from "../drawing/marks";
import { assemblePng, sliceOf, type ISlice, type TDeflate } from "../png/assemble";
import { activeDesign, progressOf } from "../calendar/progress";
import { unfilterRows, plainRows } from "../png/sub-filter";
import { paintText } from "../text/text";
import type { IPack, TPackBand, TSliceRef } from "./format";

export { readPack } from "./format";

export interface ICodec {
  deflate: TDeflate;
  inflate: (deflated: Uint8Array, length: number) => Uint8Array;
  crc?: (bytes: Uint8Array) => number;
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
      const states = strip.cells.map((cell) => stateOf(cell.index, progress));

      return composeStrip(
        pack,
        stored,
        strip,
        states,
        codec,
        strip.cells.length === counts?.get(stored.y),
      );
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
  strip: IStrip,
  states: readonly TMarkState[],
  codec: ICodec,
  isWhole: boolean,
): ISlice {
  const [first] = states;

  if (isWhole && first && first !== "today" && states.every((state) => state === first)) {
    return storedSlice(pack, stored, stored[first]);
  }

  const { w: width } = pack.design;
  const todayColor = parseColor(pack.design.today);
  const { height } = stored;
  const open = (ref: TSliceRef | undefined) =>
    unfilterRows(
      codec.inflate(storedSlice(pack, stored, ref).deflated, (width * 3 + 1) * height),
      width,
      height,
    );
  const stencils = stencilsFor(pack.design, height);

  // A bare band is cheaper to stamp once than decoding three different versions.
  if (stored.plain) {
    const rgb =
      stored.plain.adler === 0 && stored.plain.crc === 0
        ? new Uint8Array(storedSlice(pack, stored, stored.plain).deflated)
        : open(stored.plain);
    const colors = {
      today: todayColor,
      ahead: parseColor(pack.design.ahead),
      lived: parseColor(pack.design.lived),
    };

    strip.cells.forEach(({ x }, i) => {
      const state = states[i] ?? "ahead";
      const shape = state === "today" ? stencils.today : stencils.normal;

      stampMark(rgb, width, { x, y: 0 }, shape, height, colors[state]);
    });

    return sliceOf(plainRows(rgb, width, height), codec.deflate, codec.crc);
  }

  const rgb = open(stored.ahead);
  const lived = states.includes("lived") ? open(stored.lived) : undefined;

  strip.cells.forEach(({ x }, i) => {
    if (states[i] === "today") {
      stampMark(rgb, width, { x, y: 0 }, stencils.today, height, todayColor);
    } else if (states[i] === "lived" && lived) {
      for (let y = 0; y < height; y++) {
        const from = (y * width + x) * 3;

        rgb.set(lived.subarray(from, from + height * 3), from);
      }
    }
  });

  return sliceOf(plainRows(rgb, width, height), codec.deflate, codec.crc);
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
  const { w: width } = pack.design;
  const plain = storedSlice(pack, stored, stored.plain);
  const rgb = new Uint8Array(plain.deflated);
  stampText(rgb, pack.design, { line, text });

  return sliceOf(plainRows(rgb, width, stored.height), codec.deflate, codec.crc);
}

export function stampText(
  rgb: Uint8Array,
  { w: width, ink, lived }: TDesign,
  { line, text }: ILabel,
) {
  const color = parseColor(ink ?? lived);

  const coverage = paintText(text, width, line);

  for (let i = 0; i < coverage.length; i++) {
    const level = Math.round((coverage[i] ?? 0) * LEVELS);

    if (level) blend(rgb, i * 3, color, level / LEVELS);
  }
}

function blend(rgb: Uint8Array, at: number, { rgb: color, alpha }: IColor, cover: number) {
  if (cover === 0) return;

  for (let channel = 0; channel < 3; channel++) {
    const under = rgb[at + channel] ?? 0;

    rgb[at + channel] = Math.round(under + ((color[channel] ?? 0) - under) * cover * alpha);
  }
}
