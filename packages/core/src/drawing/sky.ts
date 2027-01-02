import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { INK } from "./inks";
import type { ISegment } from "./marks";

const COLUMNS = 50;
const LEVELS = 3;
/** Rows over which the picture fades out next to the calendar. */
const FADE = 5;
const NEW_MOON = 10_962.76;
const LUNAR_MONTH = 29.530588853;

/** The height of the wallpaper in dots, and random numbers that change every day. */
interface INight {
  rows: number;
  day: TDay;
  random: (n: number) => number;
}

/** Where a dot is, in dots from the top left corner. */
interface ISpot {
  x: number;
  y: number;
  isAbove: boolean;
}

/** Works out what stays the same all night once, because there are thousands of spots. */
type TScene = (night: INight) => (spot: ISpot) => number;

export interface ISky {
  pitch: number;
  rows: { y: number; segments: ISegment[] }[];
}

/** Faint dots above and below the calendar that make a new picture every night. */
export function skyOf(design: TDesign, day: TDay, free: { top: number; bottom: number }): ISky {
  const pitch = Math.max(4, Math.round(design.w / COLUMNS));
  const columns = Math.floor(design.w / pitch);
  const left = Math.floor((design.w - columns * pitch) / 2);
  const rows: ISky["rows"] = [];
  const scene = SCENES[((day % SCENES.length) + SCENES.length) % SCENES.length] ?? moon;
  const light = scene({ rows: design.h / pitch, day, random: (n) => noise(n, day) });

  const addRow = (top: number, distance: number, isAbove: boolean) => {
    const fade = Math.min(1, (distance + 1) / FADE);
    const segments: ISegment[] = [];

    for (let x = 0; x < columns; x++) {
      const spot = { x, y: top / pitch, isAbove };
      const level = Math.min(Math.round(light(spot) * fade * LEVELS), LEVELS);

      if (level <= 0) continue;

      const ink = INK.sky + level - 1;
      const last = segments.at(-1);
      const at = left + x * pitch;

      if (last && last.ink === ink && last.x + last.count * pitch === at) last.count++;
      else segments.push({ x: at, count: 1, ink, isToday: false });
    }

    if (segments.length > 0) rows.push({ y: top, segments });
  };

  for (let i = 0; free.top - (i + 1) * pitch >= 0; i++) addRow(free.top - (i + 1) * pitch, i, true);
  for (let i = 0; free.bottom + (i + 1) * pitch <= design.h; i++)
    addRow(free.bottom + i * pitch, i, false);

  return { pitch, rows };
}

/** The same number from 0 to 1 for the same two numbers, on every computer. */
function noise(n: number, day: TDay): number {
  let hash = Math.imul(Math.round(n) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(day, 0xc2b2ae35);

  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
  hash = Math.imul(hash ^ (hash >>> 12), 0x297a2d39);

  return ((hash ^ (hash >>> 15)) >>> 0) / 2 ** 32;
}

const stars: TScene =
  ({ random }) =>
  ({ x, y }) => {
    const luck = random(Math.floor(y) * 1000 + x);

    return luck > 0.93 ? 0.34 + ((luck - 0.93) / 0.07) * 0.66 : 0;
  };

/** The share of the month since the last new moon. */
export function moonPhase(day: TDay): number {
  const months = (day - NEW_MOON) / LUNAR_MONTH;

  return months - Math.floor(months);
}

/** Tonight's real moon over the sea, as seen from the northern half of the world. */
const moon: TScene = (night) => {
  const { rows, random, day } = night;
  const sky = stars(night);
  const center = random(1) > 0.5 ? 0.8 * COLUMNS : 0.2 * COLUMNS;
  const swell = random(2) * 6;
  const phase = moonPhase(day);
  const edge = Math.cos(phase * 2 * Math.PI);
  const radius = 6.2;

  return (spot) => {
    const { x, y, isAbove } = spot;

    if (!isAbove) {
      const wave = Math.sin(x * 0.42 + Math.floor(y) * 2.1 + swell);
      const glow = Math.max(0, 1 - Math.abs(x - center) / 9);

      return wave > 0.35 ? 0.34 + glow * 0.6 : 0;
    }

    const across = (x + 0.5 - center) / radius;
    const down = (y + 0.5 - rows * 0.085) / radius;

    if (across * across + down * down > 1) return sky(spot);

    const shadow = edge * Math.sqrt(1 - down * down);

    return (phase < 0.5 ? across > shadow : across < -shadow) ? 1 : 0.34;
  };
};

const waves: TScene = ({ random }) => {
  const start = random(1) * 6;
  const width = 0.14 + random(2) * 0.1;

  return ({ x, y }) => {
    const bend = Math.sin(y * 0.21 + start) * 2.4;

    return Math.max(0, Math.sin(x * width + bend + y * 0.3)) ** 1.5;
  };
};

const hills: TScene = (night) => {
  const { rows, random } = night;
  const sky = stars(night);
  const layers = [3, 2, 1].map((layer) => ({
    light: layer / 3,
    height: rows * (0.02 + (4 - layer) * 0.028),
    width: 0.08 + random(layer) * 0.08,
    start: random(layer + 10) * 6,
    bump: random(layer + 20) * 6,
  }));

  return (spot) => {
    const { x, y, isAbove } = spot;

    if (isAbove) return sky(spot);

    for (const { light, height, width, start, bump } of layers) {
      const ridge = Math.sin(x * width + start) * 2.2 + Math.sin(x * 0.27 + bump) * 0.8;

      if (rows - y < height + ridge) return light;
    }

    return 0;
  };
};

const ripples: TScene = ({ rows, random }) => {
  const left = COLUMNS * random(1);
  const top = rows * (0.05 + random(2) * 0.1);

  return ({ x, y }) => {
    const away = Math.hypot(x - left, y - top);

    return Math.max(0, Math.sin(away * 0.62)) * Math.max(0.25, 1 - away / rows);
  };
};

const rain: TScene =
  ({ random }) =>
  ({ x, y }) => {
    const lane = Math.floor(x + y * 0.3);

    if (random(lane + 900) <= 0.35) return 0;

    const fall = (y + random(lane) * 40) % (14 + random(lane + 500) * 10);

    return fall < 5 ? (fall + 1) / 6 : 0;
  };

const aurora: TScene = (night) => {
  const { rows, random } = night;
  const sky = stars(night);
  const [long, longer, fold] = [random(1) * 6, random(2) * 6, random(3) * 6];

  return (spot) => {
    const { x, y, isAbove } = spot;
    const curtain = Math.sin(x * 0.19 + long) + Math.sin(x * 0.071 + longer);
    const base = rows * 0.17 + curtain * 3.5;
    const light = isAbove ? 1 - Math.abs(y - base + 7) / (8 + curtain * 2) : 0;

    return light > 0.15 ? light * (0.55 + 0.45 * Math.sin(x * 1.3 + fold)) : sky(spot);
  };
};

const SCENES: readonly TScene[] = [moon, waves, hills, ripples, aurora, rain];
