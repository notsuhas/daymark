import { activeDesign, layoutOf, type TDay, type TDesign } from "@daymark/core";

/** Shares of the screen. */
export interface IBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Where the grid is on the screen. */
export function boxOf(design: TDesign, today: TDay): IBox {
  const { strips, pitch } = layoutOf(activeDesign(design, today), today);
  const cells = strips.flatMap((strip) => strip.cells.map((cell) => cell.x));
  const left = cells.reduce((least, x) => Math.min(least, x), design.w);
  const right = cells.reduce((most, x) => Math.max(most, x), 0) + pitch;
  const top = strips[0]?.y ?? 0;
  const bottom = (strips.at(-1)?.y ?? 0) + pitch;

  return {
    left: left / design.w,
    top: top / design.h,
    width: (right - left) / design.w,
    height: (bottom - top) / design.h,
  };
}
