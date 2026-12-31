import { parseDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { activeDesign } from "../calendar/progress";
import { fullestLayout, type ILayout, type IStrip } from "../drawing/layout";

export interface IRows {
  y: number;
  height: number;
  strip?: IStrip;
  text?: boolean;
  headline?: boolean;
}

/** A goal and its follow-up year share the unmarked photo above and below both layouts. */
export function photoLayouts(design: TDesign) {
  const designs = [design];

  if (design.cal === "goal") designs.push(activeDesign(design, (parseDay(design.to) ?? 0) + 2));

  const layouts = designs.map((look) => {
    const layout = fullestLayout(look);

    return { look, layout, rows: drawnRows(layout) };
  });
  const top = Math.min(...layouts.map(({ rows }) => rows[0]?.y ?? 0));
  const bottom = Math.max(
    ...layouts.map(({ rows }) => {
      const last = rows.at(-1);

      return last ? last.y + last.height : design.h;
    }),
  );

  return layouts.map(({ look, layout, rows }) => {
    const bands: IRows[] = [];
    let y = 0;

    const gap = (end: number) => {
      if (end > y) bands.push({ y, height: end - y });
      y = end;
    };

    gap(top);
    for (const row of rows) {
      gap(row.y);
      bands.push(row);
      y += row.height;
    }
    gap(bottom);
    gap(design.h);

    return { look, layout, bands };
  });
}

function drawnRows(layout: ILayout): IRows[] {
  const texts = [layout.headline, layout.caption, layout.note].flatMap((line) =>
    line
      ? [{ y: line.y, height: line.height, text: true, headline: line === layout.headline }]
      : [],
  );
  const strips = layout.strips.map((strip) => ({ y: strip.y, height: layout.pitch, strip }));

  return [...texts, ...strips].sort((a, b) => a.y - b.y);
}

/** A leap-only cell needs the bare photo behind it in common years. */
export function needsPlain(design: TDesign, strip: IStrip, pitch: number): boolean {
  // On tiny grids the antialiased edges of the larger mark can still show the normal one.
  if (pitch < 12) return true;
  if (design.now === "outline" || (design.today.length === 8 && !design.today.endsWith("ff")))
    return true;
  if (design.cal !== "year") return false;

  const leapEnd = { whole: 365, months: 59, quarters: 90 }[design.group];

  return strip.runs.some(({ index, count }) => index <= leapEnd && leapEnd < index + count);
}
