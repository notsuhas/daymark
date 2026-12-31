import { constants, deflateRawSync, inflateRawSync, inflateSync } from "node:zlib";

import { parseDay } from "../calendar/dates";
import { designFromQuery, type TDesign } from "../calendar/design";
import type { ICodec } from "../photo/pack";

export const codec: ICodec = {
  deflate: (raw) => deflateRawSync(raw, { finishFlush: constants.Z_FULL_FLUSH }),
  inflate: (deflated) => inflateRawSync(deflated, { finishFlush: constants.Z_SYNC_FLUSH }),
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

export interface IDecoded {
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
