import { designFromQuery, type TDesign } from "../calendar/design";
import { CHUNK, type ISlice } from "../png/assemble";
import { storedLength } from "../png/stored";
import { planOf, type IPlan } from "./plan";

/**
 * A photo wallpaper, prepared in the browser. The file is a few counts, the design's query, a size
 * and checksum for each chunk of the plan, and then the chunks. Nearly all of them are finished
 * pieces of a PNG, so the Worker copies them and only draws today's mark and the text.
 */
const MAGIC = 0x444d4b33;
const PREFIX_BYTES = 12;
const ENTRY_BYTES = 8;
const MAX_QUERY_BYTES = 1000;
/** The empty block that ends a flush. */
const FLUSH = [0, 0, 255, 255];

export interface IPack {
  design: TDesign;
  plan: IPlan;
  slices: ISlice[];
}

export function writePack(query: string, slices: readonly ISlice[]): Uint8Array[] {
  const text = new TextEncoder().encode(query);
  const prefix = new DataView(new ArrayBuffer(PREFIX_BYTES));
  const table = new DataView(new ArrayBuffer(slices.length * ENTRY_BYTES));

  prefix.setUint32(0, MAGIC);
  prefix.setUint32(4, text.length);
  prefix.setUint32(8, slices.length);

  for (const [i, { chunk, adler }] of slices.entries()) {
    table.setUint32(i * ENTRY_BYTES, chunk.length);
    table.setUint32(i * ENTRY_BYTES + 4, adler);
  }

  return [
    new Uint8Array(prefix.buffer),
    text,
    new Uint8Array(table.buffer),
    ...slices.map(({ chunk }) => chunk),
  ];
}

/** Uploads pass `crc` to check every chunk too. What's in storage has passed that already. */
export function readPack(
  buffer: ArrayBuffer,
  crc?: (named: Uint8Array) => number,
): IPack | undefined {
  if (buffer.byteLength < PREFIX_BYTES) return undefined;

  const view = new DataView(buffer);
  const queryBytes = view.getUint32(4);
  const count = view.getUint32(8);
  const table = PREFIX_BYTES + queryBytes;
  let at = table + count * ENTRY_BYTES;

  if (view.getUint32(0) !== MAGIC || queryBytes > MAX_QUERY_BYTES) return undefined;
  if (at > buffer.byteLength) return undefined;

  const query = new TextDecoder().decode(new Uint8Array(buffer, PREFIX_BYTES, queryBytes));
  const parsed = designFromQuery(new URLSearchParams(query));

  if (!parsed.ok) return undefined;

  const { design } = parsed;
  const plan = planOf(design);

  if (plan.chunks.length !== count) return undefined;

  const stride = design.w * 3 + 1;
  const slices: ISlice[] = [];

  for (const [i, { height, isStored }] of plan.chunks.entries()) {
    const length = view.getUint32(table + i * ENTRY_BYTES);

    if (length > buffer.byteLength - at) return undefined;

    const chunk = new Uint8Array(buffer, at, length);
    const rawLength = stride * height;

    if (crc && !isChunk(chunk, isStored ? storedLength(rawLength, stride) : 0, rawLength, crc))
      return undefined;

    slices.push({ chunk, rawLength, adler: view.getUint32(table + i * ENTRY_BYTES + 4) });
    at += length;
  }

  return at === buffer.byteLength ? { design, plan, slices } : undefined;
}

/** A finished PNG data chunk, with deflate data that more data can follow. */
function isChunk(
  chunk: Uint8Array,
  exact: number,
  rawLength: number,
  crc: (named: Uint8Array) => number,
) {
  const size = chunk.length - CHUNK.extra;
  const largest = rawLength + Math.ceil(rawLength / 100) + 64;

  if (exact ? size !== exact : size < FLUSH.length || size > largest) return false;

  const view = new DataView(chunk.buffer, chunk.byteOffset, chunk.length);
  const end = CHUNK.data + size;

  return (
    view.getUint32(0) === size &&
    view.getUint32(4) === CHUNK.idat &&
    ((chunk[CHUNK.data] ?? 1) & 1) === 0 &&
    FLUSH.every((byte, i) => chunk[end - FLUSH.length + i] === byte) &&
    crc(chunk.subarray(4, end)) === view.getUint32(end)
  );
}
