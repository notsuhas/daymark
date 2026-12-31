import { adler32, joinAdler } from "./adler";

/**
 * A PNG built from separately compressed slices. Repeated slices are compressed once, which keeps
 * a full-size wallpaper far below the 10 ms of CPU that Workers Free allows.
 */
export interface ISlice {
  /** A finished data chunk. Its deflate data ends on a byte boundary and isn't marked as final. */
  chunk: Uint8Array;
  rawLength: number;
  adler: number;
}

/** Where things are in a data chunk: its size, its name, the data and a checksum. */
export const CHUNK = { idat: 0x49444154, data: 8, extra: 12 };

/** Must return raw deflate output finished with a full flush. */
export type TDeflate = (raw: Uint8Array) => Uint8Array;

interface IPngHeader {
  width: number;
  height: number;
  colorType: 2 | 3;
  palette?: Uint8Array;
}

const SIGNATURE = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
const BIT_DEPTH = 8;
const text = new TextEncoder();

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;

  for (let bit = 0; bit < 8; bit++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;

  return c;
});

function crc32(...parts: Uint8Array[]): number {
  let crc = 0xffffffff;

  for (const part of parts) {
    for (let i = 0; i < part.length; i++) {
      crc = (CRC_TABLE[(crc ^ (part[i] ?? 0)) & 255] ?? 0) ^ (crc >>> 8);
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}

export function sliceOf(raw: Uint8Array, deflate: TDeflate): ISlice {
  const data = deflate(raw);
  const chunk = new Uint8Array(data.length + CHUNK.extra);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, data.length);
  view.setUint32(4, CHUNK.idat);
  chunk.set(data, CHUNK.data);
  view.setUint32(CHUNK.data + data.length, crc32(chunk.subarray(4, -4)));

  return { chunk, rawLength: raw.length, adler: adler32(raw) };
}

function uint32(value: number): Uint8Array {
  return Uint8Array.of(value >>> 24, value >>> 16, value >>> 8, value);
}

function chunk(type: string, data: Uint8Array): Uint8Array[] {
  const name = text.encode(type);

  return [uint32(data.length), name, data, uint32(crc32(name, data))];
}

export function assemblePng(header: IPngHeader, slices: readonly ISlice[]): Uint8Array[] {
  const { width, height, colorType, palette } = header;
  const info = Uint8Array.of(...uint32(width), ...uint32(height), BIT_DEPTH, colorType, 0, 0, 0);
  const parts = [SIGNATURE, ...chunk("IHDR", info)];

  if (palette) parts.push(...chunk("PLTE", palette));

  parts.push(...chunk("IDAT", Uint8Array.of(0x78, 0x01)));

  let adler = 1;

  for (const slice of slices) {
    const last = parts.at(-1);
    const next = slice.chunk;

    // Chunks that follow each other in memory are passed on as one.
    if (last?.buffer === next.buffer && last.byteOffset + last.length === next.byteOffset) {
      parts[parts.length - 1] = new Uint8Array(
        next.buffer,
        last.byteOffset,
        last.length + next.length,
      );
    } else {
      parts.push(next);
    }

    adler = joinAdler(adler, slice.adler, slice.rawLength);
  }

  parts.push(...chunk("IDAT", Uint8Array.of(0x03, 0x00, ...uint32(adler))));
  parts.push(...chunk("IEND", new Uint8Array()));

  return parts;
}
