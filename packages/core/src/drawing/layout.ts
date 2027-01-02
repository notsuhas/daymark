import { daysInMonth, parseDay, periodOf, yearOf, type TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { lockScreenOf } from "../devices/lock-screen";
import type { ITextLine } from "../text/text";
import { QUOTE } from "../text/quotes";

interface ICell {
  x: number;
  index: number;
}

/** Neighboring marks with consecutive indexes. The first one is at `x`. */
interface IRun {
  x: number;
  index: number;
  count: number;
}

/** One row of marks across the full width of the wallpaper, `pitch` pixels tall. */
export interface IStrip {
  y: number;
  runs: IRun[];
  /** Every mark on its own. A life has thousands, so the Worker reads `runs` instead. */
  readonly cells: ICell[];
}

export interface ILayout {
  pitch: number;
  strips: IStrip[];
  headline: ITextLine | undefined;
  caption: ITextLine | undefined;
  /** A row for each line of a quote and one for its author. Short quotes leave some empty. */
  quote: ITextLine[];
}

/** Equal blocks of marks. Every block reserves the same rows, so leap years never move the grid. */
interface IGrid {
  counts: number[];
  blockColumns: number;
  columns: number;
  rows: number;
}

/** The space at the sides, as a share of the width. */
const ONE_WEEK = { blockColumns: 1, columns: 7, rows: 1 };
const LONGEST_QUARTER = 92;
const MARGIN = 0.115;
/** With less height than this, a life may put two years in a row. */
const ROOMY = 0.45;
/** The least height for the marks and a quote together, as a share of the width. */
const QUOTE_ROOM = 0.6;

export function layoutOf(design: TDesign, today: TDay): ILayout {
  const margin = Math.round(design.w * MARGIN);
  const { free } = lockScreenOf(design);
  const top = Math.round(design.h * free.top);
  const sizes = textSizes(design);
  const width = design.w - margin * 2;
  const room = Math.round(design.h * free.bottom) - top - sizes.total;

  const isRoomy = free.bottom - free.top > ROOMY;
  const grid =
    design.cal === "life"
      ? lifeGrid(design.years, isRoomy ? 0 : width / room)
      : gridFor(design, today, width / room);
  const blockRows = Math.ceil(grid.counts.length / grid.blockColumns);
  const unitsWide = grid.blockColumns * (grid.columns + 1) - 1;
  const unitsTall = blockRows * (grid.rows + 1) - 1;
  const fitted = Math.min(width / unitsWide, room / unitsTall, design.w / 12);
  const largest = Math.min(design.w / unitsWide, (design.h - sizes.total) / unitsTall);
  const pitch = Math.max(2, Math.floor(Math.min((fitted * design.size) / 100, largest)));

  const gridWidth = unitsWide * pitch;
  const gridHeight = unitsTall * pitch;
  const blockHeight = gridHeight + sizes.total;
  const centeredY = top + (room - gridHeight) / 2;
  const x = clamp((design.w - gridWidth) / 2 + (design.dx / 100) * design.w, design.w - gridWidth);
  const y = clamp(centeredY + (design.dy / 100) * design.h, design.h - blockHeight);
  const edge = Math.round(margin / 2);
  const center = x + gridWidth / 2;
  const gridTop = y + sizes.headline.height;
  const captionTop = gridTop + gridHeight;

  const line = (at: number, { size, height }: ITextSize): ITextLine | undefined =>
    height
      ? { face: "plain", center, y: at, size, height, left: edge, right: design.w - edge }
      : undefined;
  const { quote, quoteGap } = sizes;
  const quoteTop = captionTop + sizes.caption.height + quoteGap;

  return {
    pitch,
    strips: placeMarks(grid, { x, y: gridTop, pitch, blockRows }),
    headline: line(y, sizes.headline),
    caption: line(captionTop, sizes.caption),
    quote: Array.from({ length: QUOTE.lines + 1 }, (_, row) =>
      line(quoteTop + row * quote.height, quote),
    ).flatMap((row) => (row ? [{ ...row, face: "quote" }] : [])),
  };
}

function clamp(value: number, max: number): number {
  return Math.round(Math.min(Math.max(value, 0), max));
}

/** A tall clock with widgets can leave so little space that a quote would crush the marks. */
export function hasRoomForQuote(design: TDesign): boolean {
  const { free } = lockScreenOf(design);

  return (free.bottom - free.top) * design.h >= design.w * QUOTE_ROOM;
}

interface ITextSize {
  size: number;
  height: number;
}

function textSizes(design: TDesign) {
  const measure = (share: number, leading: number, isShown: boolean): ITextSize => {
    const size = Math.round(design.w * share);

    return { size, height: isShown ? Math.round(size * leading) : 0 };
  };
  const hasLabel = design.label === "1";
  const headline = measure(0.038, 3, hasLabel && design.cal === "goal");
  const caption = measure(0.028, 4.4, hasLabel);
  const quote = measure(QUOTE.size, 1.4, design.quote !== "0" && hasRoomForQuote(design));
  const quoteGap = Math.round(quote.height / 2);
  const total = headline.height + caption.height + quoteGap + quote.height * (QUOTE.lines + 1);

  return { headline, caption, quote, quoteGap, total };
}

/** A year in each row, or two when the space is so wide that this makes the marks larger. */
function lifeGrid(years: number, aspect: number): IGrid {
  const pairs = Math.ceil(years / 2);
  const isPaired = Math.min(aspect / 104, 1 / pairs) > Math.min(aspect / 52, 1 / years);
  const [columns, rows] = isPaired ? [104, pairs] : [52, years];

  return { counts: [years * 52], blockColumns: 1, columns, rows };
}

function gridFor(design: Exclude<TDesign, { cal: "life" }>, today: TDay, aspect: number): IGrid {
  switch (design.cal) {
    case "goal": {
      const total = (parseDay(design.to) ?? 0) - (parseDay(design.from) ?? 0) + 1;

      return singleBlock(total, total, aspect);
    }

    case "year": {
      const { first, next } = periodOf(design.span, today);

      if (design.span === "week") return { ...ONE_WEEK, counts: [next - first] };
      if (design.span === "month") return { ...ONE_WEEK, counts: [next - first], rows: 5 };
      if (design.span === "quarter") return singleBlock(next - first, LONGEST_QUARTER, aspect);

      const months = monthLengths(yearOf(today));
      const days = months.reduce((sum, count) => sum + count, 0);

      if (design.group === "months")
        return { counts: months, blockColumns: 3, columns: 7, rows: 5 };
      if (design.group === "whole") return singleBlock(days, 366, aspect);

      const quarters = [0, 3, 6, 9].map((first) =>
        months.slice(first, first + 3).reduce((sum, count) => sum + count, 0),
      );

      return { counts: quarters, blockColumns: 2, columns: 10, rows: 10 };
    }
  }
}

function monthLengths(year: number): number[] {
  return Array.from({ length: 12 }, (_, month) => daysInMonth(year, month));
}

/** Picks the column count that gives the largest marks in a space of the given aspect ratio. */
function singleBlock(count: number, reserved: number, aspect: number): IGrid {
  let best = { columns: 1, size: 0 };

  for (let columns = 1; columns <= reserved; columns++) {
    const size = Math.min(aspect / columns, 1 / Math.ceil(reserved / columns));

    if (size > best.size) best = { columns, size };
  }

  const { columns } = best;

  return { counts: [count], blockColumns: 1, columns, rows: Math.ceil(reserved / columns) };
}

interface IOrigin {
  x: number;
  y: number;
  pitch: number;
  blockRows: number;
}

function placeMarks(grid: IGrid, origin: IOrigin): IStrip[] {
  const { pitch } = origin;
  const firstIndex = grid.counts.map((_, block) =>
    grid.counts.slice(0, block).reduce((sum, count) => sum + count, 0),
  );
  const strips: IStrip[] = [];

  for (let blockRow = 0; blockRow < origin.blockRows; blockRow++) {
    for (let row = 0; row < grid.rows; row++) {
      const runs: IRun[] = [];

      for (let blockColumn = 0; blockColumn < grid.blockColumns; blockColumn++) {
        const block = blockRow * grid.blockColumns + blockColumn;
        const slot = row * grid.columns;
        const count = Math.min((grid.counts[block] ?? 0) - slot, grid.columns);

        if (count <= 0) continue;

        const x = origin.x + blockColumn * (grid.columns + 1) * pitch;

        runs.push({ x, index: (firstIndex[block] ?? 0) + slot, count });
      }

      strips.push({
        y: origin.y + (blockRow * (grid.rows + 1) + row) * pitch,
        runs,
        get cells() {
          return cellsOf(runs, pitch);
        },
      });
    }
  }

  return strips;
}

function cellsOf(runs: readonly IRun[], pitch: number): ICell[] {
  return runs.flatMap(({ x, index, count }) =>
    Array.from({ length: count }, (_, i) => ({ x: x + i * pitch, index: index + i })),
  );
}
