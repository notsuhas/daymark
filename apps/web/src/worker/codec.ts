import { constants, crc32, deflateRawSync, deflateSync, inflateRawSync } from "node:zlib";

const COMPRESSION_LEVEL = 4;
// workerd allocates the final zlib output chunk before it checks the exact length.
const INFLATE_CHUNK_BYTES = 16 * 1024;
const IDAT = crc32("IDAT");

export function deflate(raw: Uint8Array): Uint8Array {
  return deflateRawSync(raw, { level: COMPRESSION_LEVEL, finishFlush: constants.Z_FULL_FLUSH });
}

export const photoCodec = {
  deflate: (raw: Uint8Array) =>
    deflateRawSync(raw, { level: 0, finishFlush: constants.Z_FULL_FLUSH }),
  crc: (bytes: Uint8Array) => crc32(bytes, IDAT),
  /** A zlib stream ends with this checksum, and storing the bytes is little more than a copy. */
  adler: (bytes: Uint8Array) => {
    const stream = deflateSync(bytes, { level: 0 });

    return stream.readUInt32BE(stream.length - 4);
  },
  inflate: (bytes: Uint8Array, length: number) => {
    const raw = inflateRawSync(bytes, {
      finishFlush: constants.Z_SYNC_FLUSH,
      maxOutputLength: length + INFLATE_CHUNK_BYTES,
    });

    if (raw.length !== length) throw new Error("Wrong band size");

    return raw;
  },
};

/** Detect corruption without decompressing the entire photo on upload. */
export function checkSlice(bytes: Uint8Array, ref: { crc: number }): boolean {
  return photoCodec.crc(bytes) === ref.crc;
}

export const inflate = photoCodec.inflate;
