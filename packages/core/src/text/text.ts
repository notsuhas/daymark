import { GLYPHS } from "./glyphs.gen";

const UNITS = 1000;
const CURVE_STEPS = 6;

export interface ITextLine {
  x: number;
  y: number;
  size: number;
  height: number;
  /** Text starts at `x` but slides left, then shrinks, to stay between these edges. */
  left: number;
  right: number;
}

type TPoint = readonly [x: number, y: number];

export function measureText(text: string, size: number): number {
  const units = Array.from(text).reduce((sum, char) => sum + (GLYPHS[char]?.[0] ?? 0), 0);

  return (units / UNITS) * size;
}

/** Draws one line of text as coverage from 0 to 1, `width` by `line.height` pixels. */
export function paintText(text: string, width: number, line: ITextLine): Float32Array {
  const natural = measureText(text, line.size);
  const available = line.right - line.left;
  const size = natural > available ? line.size * (available / natural) : line.size;
  const canvas = new Accumulator(width, line.height);
  const baseline = Math.round((line.height + size * 0.7) / 2);
  let penX = Math.max(line.left, Math.min(line.x, line.right - natural));

  for (const char of text) {
    const glyph = GLYPHS[char];

    if (!glyph) continue;

    drawOutline(canvas, glyph[1], ([x, y]) => [
      penX + (x / UNITS) * size,
      baseline + (y / UNITS) * size,
    ]);
    penX += (glyph[0] / UNITS) * size;
  }

  return canvas.coverage();
}

function drawOutline(canvas: Accumulator, outline: string, place: (point: TPoint) => TPoint) {
  let start: TPoint = [0, 0];
  let pen: TPoint = [0, 0];

  for (const [, command, values] of outline.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    if (command === "Z") {
      canvas.line(pen, start);
      pen = start;
      continue;
    }

    const n = (values ?? "").split(" ").map(Number);
    const points: TPoint[] = [];

    for (let i = 0; i + 1 < n.length; i += 2) points.push(place([n[i] ?? 0, n[i + 1] ?? 0]));

    const end = points.at(-1) ?? pen;

    if (command === "M") {
      canvas.line(pen, start);
      start = end;
    } else {
      drawCurve(canvas, [pen, ...points]);
    }

    pen = end;
  }

  canvas.line(pen, start);
}

/** De Casteljau handles straight lines, quadratic and cubic curves alike. */
function drawCurve(canvas: Accumulator, control: readonly TPoint[]) {
  const steps = control.length === 2 ? 1 : CURVE_STEPS;
  let previous = control[0] ?? [0, 0];

  for (let step = 1; step <= steps; step++) {
    const t = step / steps;
    let points = control;

    while (points.length > 1) {
      points = points.slice(1).map((point, i): TPoint => {
        const before = points[i] ?? point;

        return [before[0] + (point[0] - before[0]) * t, before[1] + (point[1] - before[1]) * t];
      });
    }

    const next = points[0] ?? previous;

    canvas.line(previous, next);
    previous = next;
  }
}

/** Collects signed edge areas per pixel, then sums each row to get exact coverage. */
class Accumulator {
  private readonly cells: Float32Array;

  constructor(
    private readonly width: number,
    private readonly height: number,
  ) {
    this.cells = new Float32Array(width * height + 2);
  }

  line(from: TPoint, to: TPoint) {
    if (from[1] === to[1]) return;

    const direction = from[1] < to[1] ? 1 : -1;
    const [upper, lower] = direction === 1 ? [from, to] : [to, from];
    const slope = (lower[0] - upper[0]) / (lower[1] - upper[1]);
    const lastRow = Math.min(this.height, Math.ceil(lower[1]));

    for (let row = Math.max(0, Math.floor(upper[1])); row < lastRow; row++) {
      const top = Math.max(row, upper[1]);
      const bottom = Math.min(row + 1, lower[1]);
      const xTop = upper[0] + (top - upper[1]) * slope;
      const xBottom = upper[0] + (bottom - upper[1]) * slope;

      this.rowEdge(
        row,
        Math.min(xTop, xBottom),
        Math.max(xTop, xBottom),
        (bottom - top) * direction,
      );
    }
  }

  private rowEdge(row: number, left: number, right: number, area: number) {
    const first = Math.max(0, Math.floor(left));
    const last = Math.min(this.width - 1, Math.max(first, Math.ceil(right) - 1));
    let covered = 0;

    for (let x = first; x <= last; x++) {
      const total = x === last ? 1 : shareLeftOf(x + 1, left, right);
      const share = total - covered;
      const middle = (Math.max(left, x) + Math.min(right, x + 1)) / 2 - x;

      this.add(row * this.width + x, area * share * (1 - middle));
      this.add(row * this.width + x + 1, area * share * middle);
      covered = total;
    }
  }

  private add(index: number, value: number) {
    this.cells[index] = (this.cells[index] ?? 0) + value;
  }

  coverage(): Float32Array {
    const out = new Float32Array(this.width * this.height);

    for (let row = 0; row < this.height; row++) {
      let sum = 0;

      for (let x = 0; x < this.width; x++) {
        const index = row * this.width + x;

        sum += this.cells[index] ?? 0;
        out[index] = Math.min(Math.abs(sum), 1);
      }
    }

    return out;
  }
}

function shareLeftOf(x: number, left: number, right: number): number {
  return right === left ? 1 : Math.min(Math.max((x - left) / (right - left), 0), 1);
}
