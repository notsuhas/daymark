/** Steps between a color and the ground behind it, for smooth edges. */
export const LEVELS = 12;
const SAMPLES = 4;
/** The radius of a dot, as a share of its cell. Today's is larger. */
const RADIUS = { normal: 0.35, today: 0.35 * 1.28 };

/** Coverage from 0 to LEVELS for one dot in a `pitch` by `pitch` cell. */
export interface IStencil {
  levels: Uint8Array;
  /** 1 for each row that looks the same as the one above it. */
  repeats: Uint8Array;
}

export interface IStencils {
  pitch: number;
  normal: IStencil;
  today: IStencil;
}

export function stencilsFor(pitch: number): IStencils {
  return { pitch, normal: stencil(pitch, RADIUS.normal), today: stencil(pitch, RADIUS.today) };
}

/**
 * Finds the first covered sample in each line of samples, from the top edge to the center.
 * Dots widen toward the center, so following their edge replaces testing every sample.
 */
function edgeOf(pitch: number, radius: number): Int32Array {
  const half = (pitch * SAMPLES) / 2;
  const edge = new Int32Array(half);
  const distance = (sample: number) => Math.abs((sample + 0.5) / SAMPLES / pitch - 0.5);
  let start = half;

  for (let line = 0; line < half; line++) {
    const dy = distance(line);

    while (start > 0 && distance(start - 1) ** 2 + dy * dy <= radius * radius) start--;

    edge[line] = start;
  }

  return edge;
}

/** A dot is symmetric, so one quarter is worked out and mirrored. */
function stencil(pitch: number, radius: number): IStencil {
  const levels = new Uint8Array(pitch * pitch);
  const repeats = new Uint8Array(pitch);
  const edge = edgeOf(pitch, radius);
  const half = Math.ceil(pitch / 2);

  for (let y = 0; y < half; y++) {
    const at = y * pitch;

    if (y > 0 && sameRow(edge, y)) {
      repeats[y] = 1;
      levels.copyWithin(at, at - pitch, at);
    } else {
      paintRow(levels, at, y, pitch, edge);
    }

    levels.copyWithin((pitch - 1 - y) * pitch, at, at + pitch);
  }

  for (let y = half; y < pitch; y++)
    repeats[y] = y === pitch - half ? 1 : (repeats[pitch - y] ?? 0);

  return { levels, repeats };
}

function sameRow(edge: Int32Array, y: number): boolean {
  for (let line = y * SAMPLES; line < (y + 1) * SAMPLES; line++) {
    if (lineStart(edge, line) !== lineStart(edge, line - SAMPLES)) return false;
  }

  return true;
}

/** The middle row of an odd cell reaches past the center, where lines mirror the ones above. */
function lineStart(edge: Int32Array, line: number): number {
  return edge[line < edge.length ? line : edge.length * 2 - 1 - line] ?? 0;
}

function paintRow(levels: Uint8Array, at: number, y: number, pitch: number, edge: Int32Array) {
  const samples = SAMPLES * SAMPLES;
  const half = Math.ceil(pitch / 2);
  const widest = edge[Math.min((y + 1) * SAMPLES, edge.length) - 1] ?? 0;

  for (let x = Math.floor(widest / SAMPLES); x < half; x++) {
    const covered = hitsAt(edge, x, y);

    if (covered === samples) {
      levels.fill(LEVELS, at + x, at + pitch - x);

      return;
    }

    const level = Math.round((covered / samples) * LEVELS);

    levels[at + x] = level;
    levels[at + pitch - 1 - x] = level;
  }
}

/** Counts the covered samples in one pixel. */
function hitsAt(edge: Int32Array, x: number, y: number): number {
  const first = x * SAMPLES;
  let hits = 0;

  for (let line = y * SAMPLES; line < (y + 1) * SAMPLES; line++) {
    const start = lineStart(edge, line);
    const end = edge.length * 2 - start;

    hits += Math.max(Math.min(first + SAMPLES, end) - Math.max(first, start), 0);
  }

  return hits;
}
