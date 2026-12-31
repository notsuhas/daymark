import type { TDesign, TMark } from "../calendar/design";
import type { ICell } from "./layout";
import type { IProgress } from "../calendar/progress";

/** Steps between a color and the ground behind it, for smooth edges. */
export const LEVELS = 12;
const SAMPLES = 4;
const TODAY_SCALE = 1.28;
const OUTLINE_SHARE = 0.09;
const MIN_OUTLINE_PIXELS = 1.5;

export type TMarkState = "lived" | "today" | "ahead";
/** The palette holds the ground, then LEVELS steps for each of these. */
export const PALETTE_OFFSET = {
  lived: 0,
  today: LEVELS,
  ahead: LEVELS * 2,
  ink: LEVELS * 3,
} as const;

export function stateOf(index: number, progress: IProgress): TMarkState {
  if (index === progress.current) return "today";

  return index < progress.lived ? "lived" : "ahead";
}

/**
 * Coverage from 0 to LEVELS for one mark in a `pitch` by `pitch` cell.
 * Every shape is symmetric, so one quarter is sampled and mirrored.
 */
function stencil(pitch: number, contains: TShape): Uint8Array {
  const cells = new Uint8Array(pitch * pitch);
  const half = Math.ceil(pitch / 2);

  for (let y = 0; y < half; y++) {
    for (let x = 0; x < half; x++) {
      const level = coverageAt(x, y, pitch, contains);
      const mirrorX = pitch - 1 - x;
      const mirrorRow = (pitch - 1 - y) * pitch;

      cells[y * pitch + x] = level;
      cells[y * pitch + mirrorX] = level;
      cells[mirrorRow + x] = level;
      cells[mirrorRow + mirrorX] = level;
    }
  }

  return cells;
}

type TShape = (dx: number, dy: number) => boolean;

function coverageAt(x: number, y: number, pitch: number, contains: TShape): number {
  let hits = 0;

  for (let sample = 0; sample < SAMPLES * SAMPLES; sample++) {
    const sampleX = x + ((sample % SAMPLES) + 0.5) / SAMPLES;
    const sampleY = y + (Math.floor(sample / SAMPLES) + 0.5) / SAMPLES;

    if (contains(Math.abs(sampleX / pitch - 0.5), Math.abs(sampleY / pitch - 0.5))) hits++;
  }

  return Math.round((hits / (SAMPLES * SAMPLES)) * LEVELS);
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

interface IStencils {
  pitch: number;
  normal: Uint8Array;
  today: Uint8Array;
}

/** Today's mark is larger, and can be an outline with the background showing through. */
export function stencilsFor(design: Pick<TDesign, "mark" | "now">, pitch: number): IStencils {
  const outer = shapeOf(design.mark, TODAY_SCALE);
  const thickness = Math.max(OUTLINE_SHARE, MIN_OUTLINE_PIXELS / pitch);
  const outline: TShape = (dx, dy) => outer(dx, dy) && !outer(dx + thickness, dy + thickness * 0.4);

  return {
    pitch,
    normal: stencil(pitch, shapeOf(design.mark, 1)),
    today: stencil(pitch, design.now === "outline" ? outline : outer),
  };
}

/** One strip of palette indexes, one byte per pixel. */
export function paintStrip(
  width: number,
  cells: readonly ICell[],
  states: readonly TMarkState[],
  stencils: IStencils,
): Uint8Array {
  const { pitch } = stencils;
  const pixels = new Uint8Array(width * pitch);

  const inked = {
    lived: ink(stencils.normal, PALETTE_OFFSET.lived),
    today: ink(stencils.today, PALETTE_OFFSET.today),
    ahead: ink(stencils.normal, PALETTE_OFFSET.ahead),
  };

  cells.forEach((cell, position) => {
    const shape = inked[states[position] ?? "ahead"];

    for (let y = 0; y < pitch; y++) {
      pixels.set(shape.subarray(y * pitch, (y + 1) * pitch), y * width + cell.x);
    }
  });

  return pixels;
}

function ink(shape: Uint8Array, offset: number): Uint8Array {
  return shape.map((level) => (level > 0 ? offset + level : 0));
}
