export interface IColor {
  rgb: readonly [red: number, green: number, blue: number];
  /** 0 is invisible, 1 is solid. */
  alpha: number;
}

/** Reads `rrggbb` or `rrggbbaa`. */
export function parseColor(hex: string): IColor {
  const channel = (at: number) => Number.parseInt(hex.slice(at, at + 2), 16);

  return {
    rgb: [channel(0), channel(2), channel(4)],
    alpha: hex.length === 8 ? channel(6) / 255 : 1,
  };
}
