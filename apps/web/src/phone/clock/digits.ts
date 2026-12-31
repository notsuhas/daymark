/** A digit's outline in points: lines drawn with the clock's stroke, and solid shapes. */
interface IGlyph {
  x: number;
  strokes: string;
  solids: string;
}

interface IBox {
  width: number;
  height: number;
  stroke: number;
}

/** Widths and strokes of the iOS clock in points on a 402 point wide screen, regular to tallest. */
const WIDTH = { regular: 66, tallest: 83 };
const STROKE = { regular: 15, tallest: 21 };
const WIDEST_CLOCK = 342;
const GAP = 0.155;
/** How wide each character is next to a zero. */
const SHARES: Record<string, number> = { "1": 0.6, "4": 1.06, "7": 0.93, ":": 0.33, ".": 0.33 };

/**
 * Digits like the ones iOS draws when its clock is pulled down: they get much taller, a little
 * wider, and keep an even stroke. Undefined when the time isn't written with these digits.
 */
export function tallDigits(time: string, pull: number, height: number) {
  const chars = Array.from(time);

  if (!chars.every((char) => /[0-9:.]/.test(char))) return undefined;

  const wanted = WIDTH.regular + (WIDTH.tallest - WIDTH.regular) * pull ** 0.35;
  const total = chars.reduce((sum, char) => sum + shareOf(char), GAP * (chars.length - 1));
  const width = Math.min(wanted, WIDEST_CLOCK / total);
  const stroke = STROKE.regular + (STROKE.tallest - STROKE.regular) * Math.sqrt(pull);
  let x = (-total * width) / 2;

  const glyphs = chars.map((char): IGlyph => {
    const box = { width: shareOf(char) * width, height, stroke };
    const glyph = { x, strokes: strokesOf(char, box), solids: solidsOf(char, box) };

    x += box.width + GAP * width;

    return glyph;
  });

  return { glyphs, stroke };
}

function shareOf(char: string): number {
  return SHARES[char] ?? 1;
}

/** The middle of the stroke at each side, and a height as a share of the digit. */
function frameOf({ width, height, stroke }: IBox) {
  const [left, top] = [stroke / 2, stroke / 2];
  const [right, bottom] = [width - left, height - top];

  return {
    left,
    top,
    right,
    bottom,
    rx: (right - left) / 2,
    at: (share: number) => top + (bottom - top) * share,
  };
}

/** The straight part of a 2: where it starts and ends, and how far it moves left on its way down. */
function diagonalOf(box: IBox) {
  const { height, stroke } = box;
  const { right, rx, at } = frameOf(box);
  const [x, y] = [right - rx * 0.45, at(0.47)];
  // Its left edge runs into the digit's bottom left corner.
  const slant = Math.hypot(1, (x - stroke / 2) / (height - y));
  const slope = (x - (stroke / 2) * slant) / (height - y);
  const end = { x: x - slope * (height - stroke - y), y: height - stroke };

  return { x, y, slope, end, across: stroke / 2 / Math.hypot(1, slope) };
}

function strokesOf(char: string, box: IBox): string {
  const { stroke } = box;
  const { left, top, right, bottom, rx, at } = frameOf(box);
  const bend = (space: number) => Math.min(rx * 1.2, space / 2);
  const loop = (from: number, to: number) => {
    const ry = bend(to - from);

    return `M${left} ${from + ry}A${rx} ${ry} 0 0 1 ${right} ${from + ry}V${to - ry}A${rx} ${ry} 0 0 1 ${left} ${to - ry}Z`;
  };
  /** Down the right side, around the bottom and up to an open end on the left. */
  const hook = (from: number, end: number) => {
    const ry = bend(bottom - from);

    return `V${bottom - ry}A${rx} ${ry} 0 0 1 ${left} ${bottom - ry}V${Math.min(end, bottom - ry)}`;
  };
  /** From an open end on the left, over the top to the right side. */
  const arch = (end: number, to: number) => {
    const ry = bend(to - top);

    return `M${left} ${Math.max(end, top + ry)}V${top + ry}A${rx} ${ry} 0 0 1 ${right} ${top + ry}`;
  };

  switch (char) {
    case "0":
      return loop(top, bottom);
    case "2": {
      // A bend out of the arch that ends in the direction of the straight line to the corner.
      const { x, y, slope, end } = diagonalOf(box);
      const lead = at(0.47) - at(0.38);

      return `${arch(at(0.27), at(0.55))}V${at(0.27)}C${right} ${at(0.35)} ${x + slope * lead} ${y - lead} ${x} ${y}L${end.x} ${end.y}`;
    }
    case "3": {
      const waist = at(0.48);
      const upper = bend(waist - top);
      const lower = bend(bottom - waist);
      const middle = left + rx;

      return `${arch(at(0.24), waist)}V${waist - upper}A${rx} ${upper} 0 0 1 ${middle} ${waist}H${left + rx * 0.6}M${middle} ${waist}A${rx} ${lower} 0 0 1 ${right} ${waist + lower}${hook(waist, at(0.74))}`;
    }
    case "5": {
      const bowl = at(0.39);
      const ry = bend(bottom - bowl);
      // Starts behind the stem, so the bowl never shows on its left.
      const start = stroke * 0.2;
      const rise = ry * Math.sqrt(1 - ((rx - start) / rx) ** 2);

      return `M${left + start} ${bowl + ry - rise}A${rx} ${ry} 0 0 1 ${right} ${bowl + ry}${hook(bowl, at(0.71))}`;
    }
    case "6": {
      const bowl = at(0.385);
      const ry = bend(at(0.6) - top);

      return `${loop(bowl, bottom)}M${left} ${bowl + bend(bottom - bowl)}V${top + ry}A${rx} ${ry} 0 0 1 ${right} ${top + ry}V${Math.max(at(0.285), top + ry)}`;
    }
    case "8":
      return loop(top, at(0.48)) + loop(at(0.48), bottom);
    case "9":
      return `${loop(top, at(0.615))}M${right} ${at(0.615) - bend(at(0.615) - top)}${hook(at(0.4), at(0.71))}`;
    default:
      return "";
  }
}

function solidsOf(char: string, box: IBox): string {
  const { width, height, stroke } = box;
  const area = (points: number[]) => `M${points.join(" ")}Z`;
  const dot = (y: number) => {
    const radius = width / 2;

    return `M0 ${y}a${radius} ${radius} 0 0 1 ${width} 0a${radius} ${radius} 0 0 1 ${-width} 0Z`;
  };

  switch (char) {
    case "1": {
      const stem = width - stroke;

      return area([
        width,
        0,
        width,
        height,
        stem,
        height,
        stem,
        stroke * 1.25,
        0,
        stroke * 2.15,
        0,
        stroke * 1.05,
        stem + stroke * 0.05,
        0,
      ]);
    }
    case "2": {
      const { slope, end, across } = diagonalOf(box);
      const bar = height - stroke * 0.95;
      const corner = [end.x - across, end.y - slope * across];

      return area([...corner, end.x + across, bar, width, bar, width, height, 0, height]);
    }
    case "4": {
      const stem = width * 0.64;
      const bar = height * 0.79;
      const under = bar - stroke * 0.95;

      return (
        area([stem, 0, stem + stroke, 0, stem + stroke, height, stem, height]) +
        area([0, under, width, under, width, bar, 0, bar]) +
        area([stem - stroke * 0.05, 0, stem + stroke * 0.6, stroke, stroke * 1.05, under, 0, under])
      );
    }
    case "5":
      return (
        area([
          stroke * 0.12,
          0,
          width * 0.95,
          0,
          width * 0.95,
          stroke * 0.95,
          stroke * 0.12,
          stroke * 0.95,
        ]) + area([stroke * 0.12, 0, stroke * 1.12, 0, stroke, height * 0.567, 0, height * 0.567])
      );
    case "7": {
      const foot = width * 0.13;

      return area([
        0,
        0,
        width,
        0,
        width,
        stroke * 0.95,
        foot + stroke * 1.03,
        height,
        foot,
        height,
        width - stroke * 1.05,
        stroke * 0.95,
        0,
        stroke * 0.95,
      ]);
    }
    case ":":
      return dot(height * 0.29) + dot(height * 0.705);
    case ".":
      return dot(height - width / 2);
    default:
      return "";
  }
}
