import { readFileSync } from "node:fs";
import { join } from "node:path";
import { constants, crc32, deflateRawSync, inflateRawSync, inflateSync } from "node:zlib";

import { parseDay } from "../calendar/dates";
import { designFromQuery, type TDesign } from "../calendar/design";
import { kernelOf } from "../kernel/kernel";
import type { IQuote } from "../text/quotes";
import type { IPhotoTools } from "../photo/pack";

const wasm = readFileSync(join(import.meta.dir, "../kernel/kernel.wasm"));

export const drawing = kernelOf(new WebAssembly.Module(wasm), (bytes) => crc32(bytes));

export const deflate = (raw: Uint8Array): Uint8Array =>
  deflateRawSync(raw, { finishFlush: constants.Z_FULL_FLUSH });

export const tools: IPhotoTools = {
  kernel: drawing,
  inflate: (deflated) => inflateRawSync(deflated, { finishFlush: constants.Z_SYNC_FLUSH }),
};

/** As long as a quote can be: three lines and an author. */
export const LONG_QUOTE: IQuote = {
  lines: [
    "Only consider at what price you sell",
    "your freedom of will. If you must sell",
    "it, man, “at least” don’t sell it cheap.",
  ],
  author: "ZENO OF ÉLÉA",
  width: 0.79,
};

export function day(iso: string): number {
  const parsed = parseDay(iso);

  if (parsed === undefined) throw new Error(`Not a date: ${iso}`);

  return parsed;
}

export function design(query: string, size = "w=400&h=868"): TDesign {
  const parsed = designFromQuery(new URLSearchParams(`${query}&${size}`));

  if (!parsed.ok) throw new Error(parsed.message);

  return parsed.design;
}

interface IDecoded {
  width: number;
  height: number;
  /** Row bytes with their filter byte. */
  raw: Buffer;
}

/** Reads a PNG with zlib's own checksum checks, independent of the code under test. */
export function decodePng(parts: Uint8Array[]): IDecoded {
  const png = Buffer.concat(parts);
  const data: Buffer[] = [];

  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    const body = png.subarray(at + 4, at + 8 + length);

    if (Bun.hash.crc32(body) !== png.readUInt32BE(at + 8 + length)) throw new Error("Bad CRC");
    if (body.subarray(0, 4).toString() === "IDAT") data.push(body.subarray(4));

    at += 12 + length;
  }

  return {
    width: png.readUInt32BE(16),
    height: png.readUInt32BE(20),
    raw: inflateSync(Buffer.concat(data)),
  };
}

/** Turns PNG rows back into RGB. */
export function unfilterRows(filtered: Uint8Array, width: number, height: number): Uint8Array {
  const rowBytes = width * 3;
  const rgb = new Uint8Array(rowBytes * height);

  for (let y = 0; y < height; y++) {
    const from = y * (rowBytes + 1) + 1;
    const to = y * rowBytes;

    if (filtered[from - 1] === 0) {
      rgb.set(filtered.subarray(from, from + rowBytes), to);
      continue;
    }

    let red = 0;
    let green = 0;
    let blue = 0;

    for (let i = 0; i < rowBytes; i += 3) {
      rgb[to + i] = red += filtered[from + i] ?? 0;
      rgb[to + i + 1] = green += filtered[from + i + 1] ?? 0;
      rgb[to + i + 2] = blue += filtered[from + i + 2] ?? 0;
    }
  }

  return rgb;
}
