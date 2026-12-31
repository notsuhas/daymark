import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { parseColor } from "../colors/colors";
import { colorOf, type ILabel } from "../drawing/labels";
import { CHUNK, type ISlice } from "../png/assemble";
import { paletteOf } from "../png/flat";
import { storeRows } from "../png/stored";
import type { IQuote } from "../text/quotes";
import { startKernel } from "./memory";
import { MARK, SceneWriter } from "./scene";

/** Where `look` holds the checksum of the rows, which every change updates. */
const ADLER = 2;

/** Rows of a photo to change, and columns to take from other versions of them first. */
export interface IStripRows {
  rows: Uint8Array;
  adler: number;
  copies: { from: Uint8Array; left: number; right: number }[];
}

export interface IKernel {
  /** A finished PNG of the same picture as `renderFlat`. */
  drawFlat: (design: TDesign, today: TDay, quote?: IQuote) => Uint8Array<ArrayBuffer>;
  /** Draws a line of text on a band that is stored without compression or a filter. */
  drawText: (design: TDesign, label: ILabel, bare: ISlice) => ISlice;
  /** Draws today's mark on a row of marks, with its cell starting at `x`. */
  drawMark: (design: TDesign, cell: { x: number; pitch: number }, strip: IStripRows) => ISlice;
}

/** `crc` is a fast CRC-32, which zlib has. */
export function kernelOf(module: WebAssembly.Module, crc: (bytes: Uint8Array) => number): IKernel {
  let ready: IKernel | undefined;

  const use = <TResult>(work: (kernel: IKernel) => TResult): TResult => {
    const kernel = ready ?? connect(module, crc);

    // A failed call can leave half a drawing in memory, so only a finished one is used again.
    ready = undefined;

    const result = work(kernel);

    ready = kernel;

    return result;
  };

  return {
    drawFlat: (...args) => use((kernel) => kernel.drawFlat(...args)),
    drawText: (...args) => use((kernel) => kernel.drawText(...args)),
    drawMark: (...args) => use((kernel) => kernel.drawMark(...args)),
  };
}

function connect(module: WebAssembly.Module, crc: (bytes: Uint8Array) => number): IKernel {
  const { bytes, numbers, call } = startKernel(module);
  const palette = bytes("palette");
  const look = numbers("look");
  const band = bytes("chunk");
  const other = bytes("other");
  const out = bytes("out");
  const scene = new SceneWriter(numbers("scene"), bytes("outlines"));

  const setLook = (size: { w: number; height: number }, color: string, ...more: number[]) => {
    const { rgb, alpha } = parseColor(color);

    look.set([size.w, size.height, look[ADLER] ?? 0, ...rgb, alpha, ...more]);
  };
  const change = (...args: Parameters<typeof call>) => {
    look[ADLER] = call(...args);
  };
  const sliceOf = (length: number, rawLength: number): ISlice => {
    const chunk = band.slice(0, length);

    new DataView(chunk.buffer).setUint32(length - 4, crc(chunk.subarray(4, -4)));

    return { chunk, rawLength, adler: look[ADLER] ?? 0 };
  };

  return {
    drawFlat(design, today, quote) {
      const steps = paletteOf(design);

      scene.write(design, today, quote);
      palette.set(steps);

      const length = call(
        "draw",
        ["scene", scene.length],
        ["outlines", scene.outlineBytes],
        ["palette", steps.length],
        "cells",
        "levels",
        "edges",
        "bands",
        "out",
      );

      return out.slice(0, length);
    },

    drawText(design, label, { chunk, rawLength, adler }) {
      band.set(chunk);
      look[ADLER] = adler;
      setLook(
        { w: design.w, height: label.line.height },
        design[colorOf(label.line)] ?? design.lived,
      );
      scene.writeText(label, design.w);
      change(
        "blend_text",
        "look",
        ["scene", scene.length],
        ["outlines", scene.outlineBytes],
        "cells",
        "levels",
        ["chunk", chunk.length],
      );

      return sliceOf(chunk.length, rawLength);
    },

    drawMark(design, { x, pitch }, { rows, adler, copies }) {
      const size = storeRows(rows, design.w * 3 + 1, band.subarray(CHUNK.data));
      const length = size + CHUNK.extra;
      const header = new DataView(band.buffer, band.byteOffset);

      header.setUint32(0, size);
      header.setUint32(4, CHUNK.idat);
      look[ADLER] = adler;
      setLook(
        { w: design.w, height: pitch },
        design.today,
        MARK[design.mark],
        design.now === "outline" ? 1 : 0,
        x,
      );

      for (const { from, left, right } of copies) {
        other.set(from);
        change("copy_columns", "look", ["other", from.length], left, right, ["chunk", length]);
      }

      change("blend_mark", "look", "edges", "levels", ["chunk", length]);

      return sliceOf(length, rows.length);
    },
  };
}
