import { parseDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { activeDesign } from "../calendar/progress";
import { layoutOf, type ILayout, type IStrip } from "../drawing/layout";
import type { ITextLine } from "../text/text";

/** Below this, marks can touch the edge of their cell, so filtered cells can't be moved around. */
const FILTERED_PITCH = 12;
/** How tall captions and quotes really are, for their size. The rest of their line stays photo. */
const INK_HEIGHT = 1.2;
const LEAP_DAY = parseDay("2024-02-29") ?? 0;
const COMMON_DAY = parseDay("2023-01-01") ?? 0;

/**
 * A strip never changes on days when today's mark isn't in it, apart from how many of its blocks
 * are lived. So it is stored once for each count, and again if a common year has fewer marks.
 */
export interface IStripPlan {
  leap: IStrip;
  common: IStrip;
  /** Common years look the same here, even though their days after February are numbered lower. */
  isShared: boolean;
  hasBare: boolean;
}

export interface IBand {
  y: number;
  height: number;
  /** Text changes daily, so its band isn't compressed. A headline is part of the photo. */
  kind: "photo" | "headline" | "text" | "strip";
  strip?: IStripPlan;
  /** The chunk with the first version of this band, and how far apart its versions are. */
  first: number;
  step: number;
}

export interface ILook {
  design: TDesign;
  layout: ILayout;
  bands: IBand[];
}

export interface IPlan {
  /** A goal is followed by the year, once it has passed. */
  looks: ILook[];
  /** What each stored chunk holds, in order. */
  chunks: { height: number; isStored: boolean }[];
}

type TRow = Omit<IBand, "first" | "step">;

/** The browser and the Worker both work out what a stored photo holds, so the file doesn't say. */
export function planOf(design: TDesign): IPlan {
  const designs = [design];

  if (design.cal === "goal") designs.push(activeDesign(design, (parseDay(design.to) ?? 0) + 2));

  const chunks: IPlan["chunks"] = [];
  const gaps = new Map<string, number>();
  const drawn = designs.map((look) => {
    const layout = layoutOf(look, LEAP_DAY);

    return { design: look, layout, rows: drawnRows(look, layout) };
  });
  // Both looks share the bare photo above and below.
  const top = Math.min(...drawn.flatMap(({ rows }) => rows[0]?.y ?? []));
  const bottom = Math.max(...drawn.flatMap(({ rows }) => rows.map((row) => row.y + row.height)));
  const looks = drawn.map(({ design: look, layout, rows }): ILook => {
    const bands: IBand[] = [];
    let y = 0;

    const gap = (end: number) => {
      if (end <= y) return;

      const key = `${y}/${end}`;
      const first = gaps.get(key) ?? chunks.push({ height: end - y, isStored: false }) - 1;

      gaps.set(key, first);
      bands.push({ y, height: end - y, kind: "photo", first, step: 1 });
      y = end;
    };

    gap(top);
    for (const group of groupsOf(rows)) {
      gap(group[0]?.y ?? y);

      const versions = versionsOf(group[0]);
      const first = chunks.length;

      for (const [i, row] of group.entries())
        bands.push({ ...row, first: first + i, step: group.length });

      for (let i = 0; i < versions; i++)
        for (const { height, kind } of group) chunks.push({ height, isStored: kind === "text" });

      y += group.reduce((sum, { height }) => sum + height, 0);
    }
    gap(bottom);
    gap(design.h);

    return { design: look, layout, bands };
  });

  return { looks, chunks };
}

/** Strips that touch are stored version by version, so a day mostly needs whole stretches. */
function groupsOf(rows: readonly TRow[]): TRow[][] {
  const groups: TRow[][] = [];

  for (const row of rows) {
    const group = groups.at(-1);
    const last = group?.at(-1);
    const isNext = last?.strip && row.strip && last.y + last.height === row.y;

    if (group && isNext && versionsOf(last) === versionsOf(row)) group.push(row);
    else groups.push([row]);
  }

  return groups;
}

function versionsOf(row: TRow | undefined): number {
  if (!row?.strip) return 1;

  const { leap, common, isShared, hasBare } = row.strip;

  return leap.runs.length + 1 + (isShared ? 0 : common.runs.length + 1) + (hasBare ? 1 : 0);
}

function drawnRows(design: TDesign, layout: ILayout): TRow[] {
  const { headline, caption, quote, pitch } = layout;
  const rows: TRow[] = [];

  if (headline) rows.push({ y: headline.y, height: headline.height, kind: "headline" });

  const others = design.cal === "year" ? layoutOf(design, COMMON_DAY).strips : [];
  const hasBare = keepsBare(design, layout);

  for (const [i, leap] of layout.strips.entries()) {
    const common = others[i] ?? leap;
    const strip = { leap, common, isShared: isAlike(leap, common), hasBare };

    rows.push({ y: leap.y, height: pitch, kind: "strip", strip });
  }

  for (const line of [caption, ...quote]) {
    if (line) rows.push({ y: inkOf(line).y, height: inkOf(line).height, kind: "text" });
  }

  return rows;
}

function isAlike(a: IStrip, b: IStrip): boolean {
  return (
    a.runs.length === b.runs.length && a.runs.every(({ count }, i) => count === b.runs[i]?.count)
  );
}

/** The rows of a line that its letters can reach. Both ends move alike, which keeps the baseline. */
export function inkOf(line: ITextLine): ITextLine {
  const trim = Math.max(0, Math.floor((line.height - line.size * INK_HEIGHT) / 2));

  return { ...line, y: line.y + trim, height: line.height - trim * 2 };
}

/** Whether something of the photo, or of the mark that was there, shows through today's mark. */
function keepsBare({ now, today }: TDesign, { pitch }: ILayout): boolean {
  const isClear = today.length === 8 && !today.endsWith("ff");

  return now === "outline" || isClear || !isFiltered(pitch);
}

export function isFiltered(height: number): boolean {
  return height >= FILTERED_PITCH;
}
