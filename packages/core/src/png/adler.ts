const BASE = 65521;
/** The most bytes that can be summed before the totals need reducing. */
const RUN = 5552;

export function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;

  for (let start = 0; start < bytes.length; start += RUN) {
    const end = Math.min(start + RUN, bytes.length);

    for (let i = start; i < end; i++) {
      a += bytes[i] ?? 0;
      b += a;
    }

    a %= BASE;
    b %= BASE;
  }

  return ((b << 16) | a) >>> 0;
}

/** Checksum of two byte runs joined together, from the checksums of each run. */
export function joinAdler(first: number, second: number, secondLength: number): number {
  const a1 = first & 0xffff;
  const a2 = second & 0xffff;
  const a = (a1 + a2 + BASE - 1) % BASE;
  const carried = ((secondLength % BASE) * (a1 + BASE - 1)) % BASE;
  const b = ((first >>> 16) + (second >>> 16) + carried) % BASE;

  return ((b << 16) | a) >>> 0;
}
