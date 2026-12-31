import type { TDesign } from "../calendar/design";
import { parseColor, type IColor } from "../colors/colors";
import { LEVELS, type IStencil } from "../drawing/stencils";
import { paintText, type ITextLine } from "../text/text";

/** RGB rows of a photo. Filtered PNG rows start with an extra byte, so `stride` can be larger. */
interface IRgb {
  bytes: Uint8Array;
  stride: number;
}

/** Draws one mark over a photo with its top left corner at the byte `at`. */
export function stampMark(
  { bytes, stride }: IRgb,
  at: number,
  { levels }: IStencil,
  pitch: number,
  color: IColor,
) {
  const solid = new Uint8Array(color.alpha === 1 ? pitch * 3 : 0);

  for (let i = 0; i < solid.length; i++) solid[i] = color.rgb[i % 3] ?? 0;

  for (let y = 0; y < pitch; y++) {
    const row = y * pitch;

    for (let x = 0; x < pitch; x++) {
      const level = levels[row + x] ?? 0;

      if (level === 0) continue;

      const to = at + y * stride + x * 3;

      if (level < LEVELS || color.alpha < 1) {
        blend(bytes, to, color, level);
        continue;
      }

      // Copies the solid middle of the mark in one go.
      const from = x;

      while (x + 1 < pitch && levels[row + x + 1] === LEVELS) x++;

      bytes.set(solid.subarray(0, (x + 1 - from) * 3), to);
    }
  }
}

/** A photo already holds the title of its goal, which is the same every day. */
export function stampTitle(rgb: Uint8Array, design: TDesign, title: string, line: ITextLine) {
  const { w: width } = design;
  const color = parseColor(design.ink);
  const drawn = paintText([title], width, line);
  const { levels } = drawn;

  for (let row = 0, y = drawn.top; row < levels.length; row += drawn.width, y++) {
    for (let x = 0; x < drawn.width; x++) {
      const level = levels[row + x] ?? 0;

      if (level > 0) blend(rgb, (y * width + drawn.left + x) * 3, color, level);
    }
  }
}

function blend(bytes: Uint8Array, at: number, { rgb, alpha }: IColor, level: number) {
  const cover = (level / LEVELS) * alpha;
  const red = bytes[at] ?? 0;
  const green = bytes[at + 1] ?? 0;
  const blue = bytes[at + 2] ?? 0;

  bytes[at] = Math.round(red + (rgb[0] - red) * cover);
  bytes[at + 1] = Math.round(green + (rgb[1] - green) * cover);
  bytes[at + 2] = Math.round(blue + (rgb[2] - blue) * cover);
}
