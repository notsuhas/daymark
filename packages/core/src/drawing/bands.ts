import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { labelsOf, type ILabel } from "./labels";
import { layoutOf, type ICell, type ILayout } from "./layout";
import { LEVELS, paintStrip, PALETTE_OFFSET, stateOf, stencilsFor, type TMarkState } from "./marks";
import { activeDesign, progressOf } from "../calendar/progress";
import { paintText } from "../text/text";

/** A slice of the wallpaper. Slices that look the same share one `pixels` array. */
export interface IBand {
  y: number;
  height: number;
  /** Palette indexes, one byte per pixel. Undefined when the slice is only ground. */
  pixels: Uint8Array | undefined;
}

export function drawBands(original: TDesign, today: TDay): IBand[] {
  const design = activeDesign(original, today);
  const layout = layoutOf(design, today);
  const texts = labelsOf(design, today, layout).map((label) => textBand(label, design.w));
  const bands = [...texts, ...markBands(design, today, layout)].sort((a, b) => a.y - b.y);

  return fillGaps(bands, design.h);
}

function markBands(design: TDesign, today: TDay, layout: ILayout): IBand[] {
  const progress = progressOf(design, today);
  const stencils = stencilsFor(design, layout.pitch);
  const painted = new Map<string, Uint8Array>();

  return layout.strips.map((strip) => {
    const states = strip.cells.map((cell) => stateOf(cell.index, progress));
    const key = signatureOf(strip.cells, states, layout.pitch);
    const pixels = painted.get(key) ?? paintStrip(design.w, strip.cells, states, stencils);

    painted.set(key, pixels);

    return { y: strip.y, height: layout.pitch, pixels };
  });
}

/** Names each run of neighboring marks in the same state, so equal strips get equal names. */
function signatureOf(cells: readonly ICell[], states: readonly TMarkState[], pitch: number) {
  let signature = "";
  let nextX = -1;

  cells.forEach((cell, i) => {
    if (cell.x !== nextX || states[i] !== states[i - 1]) signature += `${cell.x}${states[i]}`;

    nextX = cell.x + pitch;
  });

  return `${signature}-${nextX}`;
}

function textBand({ line, text }: ILabel, width: number): IBand {
  const coverage = paintText(text, width, line);
  const pixels = new Uint8Array(coverage.length);

  for (let i = 0; i < pixels.length; i++) {
    const level = Math.round((coverage[i] ?? 0) * LEVELS);

    if (level > 0) pixels[i] = PALETTE_OFFSET.ink + level;
  }

  return { y: line.y, height: line.height, pixels };
}

export function fillGaps(bands: readonly IBand[], height: number): IBand[] {
  const filled: IBand[] = [];
  let y = 0;

  for (const band of bands) {
    if (band.y > y) filled.push({ y, height: band.y - y, pixels: undefined });

    filled.push(band);
    y = band.y + band.height;
  }

  if (y < height) filled.push({ y, height: height - y, pixels: undefined });

  return filled;
}
