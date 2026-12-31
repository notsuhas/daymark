const MAX_BLOCK = 65_535;
const BLOCK_HEADER = 5;

/** How long rows are as deflate data without compression, including an empty block at the end. */
export function storedLength(length: number, stride: number): number {
  const blockRows = Math.floor(MAX_BLOCK / stride);

  return length + (Math.ceil(length / stride / blockRows) + 1) * BLOCK_HEADER;
}

/**
 * Writes PNG rows as deflate data without compression, and returns its length. Every block holds
 * whole rows, so the kernel can find and change a pixel. See `kernel/photo.blood`.
 */
export function storeRows(rows: Uint8Array, stride: number, to: Uint8Array): number {
  const blockBytes = Math.floor(MAX_BLOCK / stride) * stride;
  let at = 0;

  const block = (bytes: Uint8Array) => {
    const { length } = bytes;

    to.set([0, length & 255, length >> 8, ~length & 255, (~length >> 8) & 255], at);
    to.set(bytes, at + BLOCK_HEADER);
    at += BLOCK_HEADER + length;
  };

  for (let from = 0; from < rows.length; from += blockBytes)
    block(rows.subarray(from, from + blockBytes));

  block(new Uint8Array());

  return at;
}
