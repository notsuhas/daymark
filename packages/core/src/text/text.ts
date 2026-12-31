import { LEVELS } from "../drawing/stencils";
import { GLYPHS } from "./glyphs.gen";
import { decodeUnit, UNITS, type TGlyphs } from "./outline";
import { SERIF } from "./serif.gen";

const CURVE_STEPS = 6;

type TFace = "plain" | "quote" | "author";

interface IFace {
  glyphs: TGlyphs;
  /** Extra space after each letter, in units. */
  tracking: number;
  /** The size of the letters, as a share of the size of their line. */
  scale: number;
}

const FACES: Record<TFace, IFace> = {
  plain: { glyphs: GLYPHS, tracking: 0, scale: 1 },
  quote: { glyphs: SERIF, tracking: 0, scale: 1 },
  author: { glyphs: GLYPHS, tracking: 90, scale: 0.6 },
};

export interface ITextLine {
  face: TFace;
  x: number;
  y: number;
  size: number;
  height: number;
  /** Text starts at `x` but slides left, then shrinks, to stay between these edges. */
  left: number;
  right: number;
}

/** The box of pixels that text covers inside its line, as levels from 0 to LEVELS. */
interface IInk {
  left: number;
  top: number;
  width: number;
  levels: Uint8Array;
}

/** Where each letter of a line goes. */
interface IPlacedText {
  glyphs: { x: number; outline: string }[];
  baseline: number;
  size: number;
  /** Every pixel the text can touch is between these columns. */
  left: number;
  right: number;
}

export function placeText(text: string, width: number, line: ITextLine): IPlacedText {
  const { glyphs: table, tracking, scale } = FACES[line.face];
  const letters = Array.from(text, (char) => table[char]).filter((glyph) => glyph !== undefined);
  const units = letters.reduce((sum, [advance]) => sum + advance + tracking, 0);
  const full = line.size * scale;
  const natural = (units / UNITS) * full;
  const available = line.right - line.left;
  const size = natural > available ? full * (available / natural) : full;
  const start = Math.max(line.left, Math.min(line.x, line.right - natural));
  // No letter reaches further than this past its own advance.
  const reach = Math.ceil(size / 4) + 1;
  let x = start;
  const glyphs = letters.map(([advance, outline]) => {
    const glyph = { x, outline };

    x += ((advance + tracking) / UNITS) * size;

    return glyph;
  });

  return {
    glyphs,
    baseline: Math.round((line.height + size * 0.7) / 2),
    size,
    left: Math.max(0, Math.floor(start) - reach),
    right: Math.min(width, Math.ceil(start + (units / UNITS) * size) + reach),
  };
}

/** Draws one line of text. */
export function paintText(text: string, width: number, line: ITextLine): IInk {
  const { glyphs, baseline, size, left, right } = placeText(text, width, line);
  const canvas = new Accumulator(left, right - left, line.height);

  for (const { x, outline } of glyphs) drawOutline(canvas, outline, x, baseline, size);

  return canvas.ink();
}

function drawOutline(canvas: Accumulator, outline: string, x: number, y: number, size: number) {
  let startX = 0;
  let startY = 0;
  let penX = 0;
  let penY = 0;

  for (let at = 0; at < outline.length;) {
    const command = outline[at];
    const toX = x + (decodeUnit(outline, at + 1) / UNITS) * size;
    const toY = y + (decodeUnit(outline, at + 3) / UNITS) * size;

    at += 5;

    if (command === "L") {
      canvas.line(penX, penY, toX, toY);
      penX = toX;
      penY = toY;
    } else if (command === "M") {
      canvas.line(penX, penY, startX, startY);
      startX = penX = toX;
      startY = penY = toY;
    } else {
      const endX = x + (decodeUnit(outline, at) / UNITS) * size;
      const endY = y + (decodeUnit(outline, at + 2) / UNITS) * size;

      at += 4;
      canvas.curve(penX, penY, toX, toY, endX, endY);
      penX = endX;
      penY = endY;
    }
  }

  canvas.line(penX, penY, startX, startY);
}

/** Collects signed edge areas per pixel, then sums each row to get exact coverage. */
class Accumulator {
  private readonly cells: Float32Array;
  private top: number;
  private bottom = 0;

  constructor(
    private readonly left: number,
    private readonly width: number,
    private readonly height: number,
  ) {
    this.cells = new Float32Array(width * height + 2);
    this.top = height;
  }

  curve(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number) {
    let fromX = x0;
    let fromY = y0;

    for (let step = 1; step <= CURVE_STEPS; step++) {
      const t = step / CURVE_STEPS;
      const ax = x0 + (x1 - x0) * t;
      const ay = y0 + (y1 - y0) * t;
      const toX = ax + (x1 + (x2 - x1) * t - ax) * t;
      const toY = ay + (y1 + (y2 - y1) * t - ay) * t;

      this.line(fromX, fromY, toX, toY);
      fromX = toX;
      fromY = toY;
    }
  }

  line(fromX: number, fromY: number, toX: number, toY: number) {
    if (fromY === toY) return;

    const isDown = fromY < toY;
    const upperX = isDown ? fromX : toX;
    const upperY = isDown ? fromY : toY;
    const lowerY = isDown ? toY : fromY;
    const slope = ((isDown ? toX : fromX) - upperX) / (lowerY - upperY);
    const firstRow = Math.max(0, Math.floor(upperY));
    const lastRow = Math.min(this.height, Math.ceil(lowerY));

    if (firstRow < this.top) this.top = firstRow;
    if (lastRow > this.bottom) this.bottom = lastRow;

    for (let row = firstRow; row < lastRow; row++) {
      const top = Math.max(row, upperY);
      const bottom = Math.min(row + 1, lowerY);
      const a = upperX + (top - upperY) * slope;
      const b = upperX + (bottom - upperY) * slope;

      this.rowEdge(row, Math.min(a, b), Math.max(a, b), isDown ? bottom - top : top - bottom);
    }
  }

  private rowEdge(row: number, left: number, right: number, area: number) {
    const { cells } = this;
    const last = Math.ceil(right) - 1;
    const start = row * this.width - this.left;
    let covered = 0;

    for (let x = Math.floor(left); ; x++) {
      const total = x >= last ? 1 : (x + 1 - left) / (right - left);
      const share = area * (total - covered);
      const middle = (Math.max(left, x) + Math.min(right, x + 1)) / 2 - x;
      const at = start + x;

      cells[at] = (cells[at] ?? 0) + share * (1 - middle);
      cells[at + 1] = (cells[at + 1] ?? 0) + share * middle;

      if (x >= last) return;

      covered = total;
    }
  }

  ink(): IInk {
    const { cells, left, width } = this;
    const top = Math.min(this.top, this.bottom);
    const levels = new Uint8Array(width * (this.bottom - top));

    for (let start = 0; start < levels.length; start += width) {
      const row = start + top * width;
      let sum = 0;

      for (let x = 0; x < width; x++) {
        sum += cells[row + x] ?? 0;
        levels[start + x] = Math.fround(Math.min(Math.abs(sum), 1)) * LEVELS + 0.5;
      }
    }

    return { left, top, width, levels };
  }
}
