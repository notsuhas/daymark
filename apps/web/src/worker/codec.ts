import { kernelOf, type IPhotoTools } from "@daymark/core";
import wasm from "@daymark/core/kernel.wasm";
import { constants, crc32, inflateRawSync } from "node:zlib";

// workerd allocates the final zlib output chunk before it checks the exact length.
const INFLATE_CHUNK_BYTES = 16 * 1024;

export const crc = (bytes: Uint8Array): number => crc32(bytes);

export const kernel = kernelOf(wasm, crc);

export function inflate(deflated: Uint8Array, length: number): Uint8Array {
  const raw = inflateRawSync(deflated, {
    finishFlush: constants.Z_SYNC_FLUSH,
    maxOutputLength: length + INFLATE_CHUNK_BYTES,
  });

  if (raw.length !== length) throw new Error("Wrong band size");

  return raw;
}

export const photoTools: IPhotoTools = { kernel, inflate };
