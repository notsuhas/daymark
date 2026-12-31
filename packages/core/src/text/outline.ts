/** Outline coordinates are two printable characters each, which are far cheaper to read than text. */
const FIRST_CHAR = 35;
const BASE = 64;
const LOWEST = -1200;

export function encodeUnit(value: number): string {
  const steps = value - LOWEST;

  if (steps < 0 || steps >= BASE * BASE) throw new Error(`Coordinate out of range: ${value}`);

  return String.fromCharCode(FIRST_CHAR + Math.floor(steps / BASE), FIRST_CHAR + (steps % BASE));
}

export function decodeUnit(outline: string, at: number): number {
  return (
    (outline.charCodeAt(at) - FIRST_CHAR) * BASE + outline.charCodeAt(at + 1) - FIRST_CHAR + LOWEST
  );
}
