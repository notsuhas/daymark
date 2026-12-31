import { z } from "zod";

import { designFromQuery, type TDesign } from "../calendar/design";
import { countOf } from "../drawing/layout";
import { needsPlain, photoLayouts, type IRows } from "./rows";

/**
 * A photo wallpaper, compressed in the browser as horizontal bands. A band of marks is stored fully
 * lived and fully ahead, so the Worker only redraws the band that holds today's mark and the text.
 */
const MAGIC = 0x444d4b32;
const PREFIX_BYTES = 8;
const MAX_HEADER_BYTES = 48_000;

const count = z.uint32();
const sliceRef = z.object({ at: count, length: count, adler: count, crc: count });
const band = z.object({
  y: count,
  height: z.number().int().positive(),
  plain: sliceRef.optional(),
  lived: sliceRef.optional(),
  ahead: sliceRef.optional(),
});
const packHeader = z.object({ query: z.string().max(1000), bands: z.array(band).max(256) });

export type TPackBand = z.output<typeof band>;
export type TSliceRef = z.output<typeof sliceRef>;

export interface IPack {
  design: TDesign;
  bands: TPackBand[];
  body: Uint8Array;
  year: TPackBand[];
  counts: Map<number, number>[];
}

export function writePack(query: string, bands: TPackBand[], body: Uint8Array[]): Uint8Array[] {
  const header = new TextEncoder().encode(JSON.stringify({ query, bands }));
  const prefix = new DataView(new ArrayBuffer(PREFIX_BYTES));

  prefix.setUint32(0, MAGIC);
  prefix.setUint32(4, header.length);

  return [new Uint8Array(prefix.buffer), header, ...body];
}

type TCheckSlice = (bytes: Uint8Array, ref: TSliceRef) => boolean;

/** Enforces the exact band shape, offsets and length limits before any inflation. */
export function readPack(buffer: ArrayBuffer, check?: TCheckSlice): IPack | undefined {
  if (buffer.byteLength < PREFIX_BYTES) return undefined;

  const prefix = new DataView(buffer);
  const headerLength = prefix.getUint32(4);
  const bodyStart = PREFIX_BYTES + headerLength;

  if (prefix.getUint32(0) !== MAGIC || headerLength > MAX_HEADER_BYTES) return undefined;
  if (bodyStart > buffer.byteLength) return undefined;

  const json = readJson(new Uint8Array(buffer, PREFIX_BYTES, headerLength));

  if (
    !json ||
    typeof json !== "object" ||
    !("bands" in json) ||
    !Array.isArray(json.bands) ||
    json.bands.length > 256
  )
    return undefined;

  const header = packHeader.safeParse(json);

  if (!header.success) return undefined;

  const parsed = designFromQuery(new URLSearchParams(header.data.query));
  const body = new Uint8Array(buffer, bodyStart);

  if (!parsed.ok) return undefined;

  return checkedPack(parsed.design, header.data.bands, body, check);
}

function readJson(bytes: Uint8Array): unknown {
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return undefined;
  }
}

function matches(row: IRows, stored: TPackBand, design: TDesign): boolean {
  if (row.y !== stored.y || row.height !== stored.height) return false;
  if (!row.strip) return !!stored.plain && !stored.lived && !stored.ahead;

  return (
    !!stored.lived && !!stored.ahead && !!stored.plain === needsPlain(design, row.strip, row.height)
  );
}

function sameSlice(a: TSliceRef, b: TSliceRef) {
  return a.at === b.at && a.length === b.length && a.adler === b.adler && a.crc === b.crc;
}

function checkedPack(
  design: TDesign,
  bands: TPackBand[],
  body: Uint8Array,
  check: TCheckSlice | undefined,
): IPack | undefined {
  const layouts = photoLayouts(design);
  const gaps = new Map<string, TSliceRef>();
  let at = 0;
  let index = 0;

  for (const { look, bands: rows } of layouts) {
    for (const row of rows) {
      const stored = bands[index++];

      if (!stored || !matches(row, stored, look)) return undefined;
      if (!row.strip && !row.text && stored.plain) {
        const key = `${row.y}/${row.height}`;
        const gap = gaps.get(key);

        if (gap) {
          if (!sameSlice(gap, stored.plain)) return undefined;
          stored.plain = gap;
          continue;
        }
        gaps.set(key, stored.plain);
      }

      for (const ref of [stored.plain, stored.lived, stored.ahead]) {
        if (!ref) continue;
        if (ref.at !== at || at + ref.length > body.length) return undefined;
        const bytes = body.subarray(at, at + ref.length);

        if (!validSlice(bytes, ref, design.w, row, check, ref === stored.plain)) return undefined;
        at += ref.length;
      }
    }
  }

  if (index !== bands.length || at !== body.length) return undefined;

  const split = layouts[0]?.bands.length ?? 0;
  const counts = layouts.map(
    ({ layout }) => new Map(layout.strips.map((strip) => [strip.y, countOf(strip)])),
  );

  return { design, bands: bands.slice(0, split), year: bands.slice(split), body, counts };
}

function validSlice(
  bytes: Uint8Array,
  ref: TSliceRef,
  width: number,
  row: IRows,
  check: TCheckSlice | undefined,
  plain: boolean,
) {
  if ((row.text && !row.headline) || (row.strip && plain && ref.adler === 0 && ref.crc === 0)) {
    return bytes.length === width * row.height * 3 && ref.adler === 0 && ref.crc === 0;
  }

  const n = bytes.length;
  const expected = (width * 3 + 1) * row.height;

  if (
    n > expected + Math.ceil(expected / 100) + 64 ||
    n < 5 ||
    ((bytes[0] ?? 0) & 1) !== 0 ||
    bytes[n - 4] !== 0 ||
    bytes[n - 3] !== 0 ||
    bytes[n - 2] !== 255 ||
    bytes[n - 1] !== 255
  )
    return false;

  return !check || check(bytes, ref);
}
