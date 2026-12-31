import { adler32, joinAdler } from "./adler";

/**
 * A PNG built from separately compressed slices. Repeated slices are compressed once, which keeps
 * a full-size wallpaper far below the 10 ms of CPU that Workers Free allows.
 */
export interface ISlice {
  /** Raw deflate data that ends on a byte boundary and isn't marked as final. */
  deflated: Uint8Array;
  rawLength: number;
  adler: number;
  crc: number;
}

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
const IDAT = text.encode("IDAT");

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

/** zlib has fast versions of both checksums, so the Worker passes them in. */
export interface ICompressor {
  deflate: TDeflate;
  crc?: (deflated: Uint8Array) => number;
  adler?: (raw: Uint8Array) => number;
}

export function sliceOf(
  raw: Uint8Array,
  { deflate, crc = dataCrc, adler = adler32 }: ICompressor,
): ISlice {
  const deflated = deflate(raw);

  return { deflated, rawLength: raw.length, adler: adler(raw), crc: crc(deflated) };
}

/** Checksum of a data chunk, which covers its name too. */
function dataCrc(deflated: Uint8Array): number {
  return crc32(IDAT, deflated);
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
    parts.push(uint32(slice.deflated.length), IDAT, slice.deflated, uint32(slice.crc));
    adler = joinAdler(adler, slice.adler, slice.rawLength);
  }

  parts.push(...chunk("IDAT", Uint8Array.of(0x03, 0x00, ...uint32(adler))));
  parts.push(...chunk("IEND", new Uint8Array()));

  return parts;
}
