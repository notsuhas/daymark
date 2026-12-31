import type { TDesign, TMark } from "../calendar/design";

/** Steps between a color and the ground behind it, for smooth edges. */
export const LEVELS = 12;
const SAMPLES = 4;
const TODAY_SCALE = 1.28;
const OUTLINE_SHARE = 0.09;
const MIN_OUTLINE_PIXELS = 1.5;

/** Whether a point is inside, by its distance from the center. Closer points are always inside. */
type TShape = (dx: number, dy: number) => boolean;

/** Coverage from 0 to LEVELS for one mark in a `pitch` by `pitch` cell. */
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

/** Today's mark is larger, and can be an outline with the background showing through. */
export function stencilsFor(design: Pick<TDesign, "mark" | "now">, pitch: number): IStencils {
  const outer = shapeOf(design.mark, TODAY_SCALE);
  const thickness = Math.max(OUTLINE_SHARE, MIN_OUTLINE_PIXELS / pitch);
  const hole: TShape = (dx, dy) => outer(dx + thickness, dy + thickness * 0.4);

  return {
    pitch,
    normal: stencil(pitch, shapeOf(design.mark, 1)),
    today: stencil(pitch, outer, design.now === "outline" ? hole : undefined),
  };
}

function shapeOf(mark: TMark, scale: number): TShape {
  switch (mark) {
    case "stroke":
      return roundedBox(0.15 * scale, 0.36 * scale, 0.1);
    case "square":
      return roundedBox(0.34 * scale, 0.34 * scale, 0.06);
    case "dot":
      return (dx, dy) => dx * dx + dy * dy <= (0.35 * scale) ** 2;
    case "diamond":
      return (dx, dy) => dx + dy <= 0.39 * scale;
  }
}

function roundedBox(halfWidth: number, halfHeight: number, radius: number): TShape {
  return (dx, dy) => {
    const outsideX = Math.max(dx - (halfWidth - radius), 0);
    const outsideY = Math.max(dy - (halfHeight - radius), 0);

    return outsideX * outsideX + outsideY * outsideY <= radius * radius;
  };
}

/**
 * Finds the first covered sample in each line of samples, from the top edge to the center.
 * Marks widen toward the center, so following their edge replaces testing every sample.
 */
function edgeOf(pitch: number, contains: TShape): Int32Array {
  const half = (pitch * SAMPLES) / 2;
  const edge = new Int32Array(half);
  const distance = (sample: number) => Math.abs((sample + 0.5) / SAMPLES / pitch - 0.5);
  let start = half;

  for (let line = 0; line < half; line++) {
    const dy = distance(line);

    while (start > 0 && contains(distance(start - 1), dy)) start--;

    edge[line] = start;
  }

  return edge;
}

/** Every shape is symmetric, so one quarter is worked out and mirrored. */
function stencil(pitch: number, outer: TShape, hole?: TShape): IStencil {
  const levels = new Uint8Array(pitch * pitch);
  const repeats = new Uint8Array(pitch);
  const outerEdge = edgeOf(pitch, outer);
  const holeEdge = hole && edgeOf(pitch, hole);
  const half = Math.ceil(pitch / 2);

  for (let y = 0; y < half; y++) {
    const at = y * pitch;

    if (y > 0 && sameRow(outerEdge, y) && (!holeEdge || sameRow(holeEdge, y))) {
      repeats[y] = 1;
      levels.copyWithin(at, at - pitch, at);
    } else {
      paintRow(levels, at, y, pitch, outerEdge, holeEdge);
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

function paintRow(
  levels: Uint8Array,
  at: number,
  y: number,
  pitch: number,
  outer: Int32Array,
  hole: Int32Array | undefined,
) {
  const samples = SAMPLES * SAMPLES;
  const half = Math.ceil(pitch / 2);
  const widest = outer[Math.min((y + 1) * SAMPLES, outer.length) - 1] ?? 0;

  for (let x = Math.floor(widest / SAMPLES); x < half; x++) {
    const covered = hitsAt(outer, x, y);
    const cut = hole ? hitsAt(hole, x, y) : 0;

    if (cut === samples) return;
    if (covered === samples && !hole) {
      levels.fill(LEVELS, at + x, at + pitch - x);

      return;
    }

    const level = Math.round(((covered - cut) / samples) * LEVELS);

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
