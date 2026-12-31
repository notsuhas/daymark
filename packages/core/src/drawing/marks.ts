import type { IProgress } from "../calendar/progress";
import type { IStrip } from "./layout";
import { LEVELS, type IStencil, type IStencils } from "./stencils";

type TMarkState = "lived" | "today" | "ahead";
/** The palette holds the ground, then LEVELS steps for each of these. */
export const PALETTE_OFFSET = {
  lived: 0,
  today: LEVELS,
  ahead: LEVELS * 2,
  ink: LEVELS * 3,
} as const;

/** Neighboring marks that look the same. */
export interface ISegment {
  x: number;
  count: number;
  state: TMarkState;
}

/** Splits a strip where marks change from lived to today to ahead. */
export function segmentsOf(strip: IStrip, progress: IProgress, pitch: number): ISegment[] {
  const segments: ISegment[] = [];
  const { lived, current } = progress;

  for (const { x, index, count } of strip.runs) {
    const add = (state: TMarkState, from: number, to: number) => {
      const first = Math.max(from, index);
      const last = Math.min(to, index + count);

      if (last > first)
        segments.push({ x: x + (first - index) * pitch, count: last - first, state });
    };
    const ahead = current === undefined ? lived : current + 1;

    add("lived", 0, lived);
    if (current !== undefined) add("today", current, ahead);
    add("ahead", ahead, Number.POSITIVE_INFINITY);
  }

  return segments;
}

export function stencilFor(state: TMarkState, stencils: IStencils): IStencil {
  return state === "today" ? stencils.today : stencils.normal;
}

/** One strip of palette indexes, one byte per pixel. */
export function paintStrip(
  width: number,
  segments: readonly ISegment[],
  stencils: IStencils,
): Uint8Array {
  const { pitch } = stencils;
  const pixels = new Uint8Array(width * pitch);

  for (const { x, count, state } of segments) {
    const offset = PALETTE_OFFSET[state];
    const shape = stencilFor(state, stencils).levels.map((level) =>
      level > 0 ? offset + level : 0,
    );

    for (let y = 0; y < pitch; y++) {
      const row = shape.subarray(y * pitch, (y + 1) * pitch);

      for (let i = 0; i < count; i++) pixels.set(row, y * width + x + i * pitch);
    }
  }

  return pixels;
}
