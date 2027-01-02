import type { IStrip } from "./layout";
import { LEVELS, type IStencil, type IStencils } from "./stencils";
import type { IStretch } from "./stretches";

/** Neighboring marks that look the same. */
export interface ISegment {
  x: number;
  count: number;
  /** A place in the palette, from INK. */
  ink: number;
  /** Today's mark is larger. */
  isToday: boolean;
}

/** Splits a strip where its marks change their look. */
export function segmentsOf(
  strip: IStrip,
  stretches: readonly IStretch[],
  pitch: number,
): ISegment[] {
  const segments: ISegment[] = [];

  for (const { x, index, count } of strip.runs) {
    let at = index;

    for (const { until, ink, isToday } of stretches) {
      if (until <= at) continue;
      if (at >= index + count) break;

      const end = Math.min(until, index + count);

      segments.push({ x: x + (at - index) * pitch, count: end - at, ink, isToday });
      at = end;
    }
  }

  return segments;
}

/** One strip of palette indexes, one byte per pixel. */
export function paintStrip(
  width: number,
  segments: readonly ISegment[],
  { pitch, normal, today }: IStencils,
): Uint8Array {
  const pixels = new Uint8Array(width * pitch);

  for (const { x, count, ink, isToday } of segments) {
    const stencil: IStencil = isToday ? today : normal;
    const shape = stencil.levels.map((level) => (level > 0 ? ink * LEVELS + level : 0));

    for (let y = 0; y < pitch; y++) {
      const row = shape.subarray(y * pitch, (y + 1) * pitch);

      for (let i = 0; i < count; i++) pixels.set(row, y * width + x + i * pitch);
    }
  }

  return pixels;
}
