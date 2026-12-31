import { describe, expect, test } from "bun:test";

import { layoutOf } from "../../drawing/layout";
import { day, design } from "../../testing/support";
import { lockScreenOf } from "../lock-screen";

const TODAY = day("2026-12-31");
const CALENDARS = [
  "cal=life&born=1996-03-14",
  "cal=life&born=1996-03-14&years=100&line=1",
  "cal=life&born=1996-03-14&years=61",
  "cal=year&line=1",
  "cal=year&group=months&line=1",
  "cal=year&group=quarters&line=1",
  "cal=goal&title=Ship&from=2026-01-01&to=2030-01-01&line=1",
  "cal=goal&title=Ship&from=2026-12-30&to=2026-12-31",
];
const PHONES = ["w=1206&h=2622", "w=1320&h=2868", "w=1080&h=2340", "w=1398&h=2034", "w=750&h=1334"];
const LOCKS = ["small", "regular", "tall&stretch=0", "tall&stretch=50", "tall"].flatMap((clock) =>
  ["none", "top", "bottom"].map((widgets) => `clock=${clock}&widgets=${widgets}`),
);

/** Checksums of the layouts from before the clock and widgets were part of a link. */
const EARLIER: [query: string, checksum: number][] = [
  ["cal=life&born=1996-03-14&w=1206&h=2622", 3242262771],
  ["cal=life&born=1996-03-14&w=1080&h=2340", 2911130448],
  ["cal=life&born=1996-03-14&w=1398&h=2034", 2884084004],
  ["cal=life&born=1996-03-14&w=750&h=1334", 1867339141],
  ["cal=life&born=1996-03-14&years=100&line=1&w=1206&h=2622", 3232273080],
  ["cal=life&born=1996-03-14&years=100&line=1&w=1080&h=2340", 314773475],
  ["cal=life&born=1996-03-14&years=100&line=1&w=1398&h=2034", 789427144],
  ["cal=life&born=1996-03-14&years=100&line=1&w=750&h=1334", 2742805110],
  ["cal=year&w=1206&h=2622", 3631671084],
  ["cal=year&w=1080&h=2340", 4233480526],
  ["cal=year&w=1398&h=2034", 67099459],
  ["cal=year&w=750&h=1334", 1275285310],
  ["cal=year&group=months&line=1&w=1206&h=2622", 3073461845],
  ["cal=year&group=months&line=1&w=1080&h=2340", 4045159464],
  ["cal=year&group=months&line=1&w=1398&h=2034", 3517145972],
  ["cal=year&group=months&line=1&w=750&h=1334", 2303649138],
  ["cal=year&group=quarters&label=0&w=1206&h=2622", 920008360],
  ["cal=year&group=quarters&label=0&w=1080&h=2340", 3380872375],
  ["cal=year&group=quarters&label=0&w=1398&h=2034", 1370139497],
  ["cal=year&group=quarters&label=0&w=750&h=1334", 3998702917],
  ["cal=goal&title=Ship&from=2026-01-01&to=2026-12-31&w=1206&h=2622", 3621655926],
  ["cal=goal&title=Ship&from=2026-01-01&to=2026-12-31&w=1080&h=2340", 3395451991],
  ["cal=goal&title=Ship&from=2026-01-01&to=2026-12-31&w=1398&h=2034", 2997223073],
  ["cal=goal&title=Ship&from=2026-01-01&to=2026-12-31&w=750&h=1334", 1075655078],
  ["cal=life&born=1996-03-14&dx=20&dy=-60&size=140&w=1206&h=2622", 341175072],
  ["cal=life&born=1996-03-14&dx=20&dy=-60&size=140&w=1080&h=2340", 1419348850],
  ["cal=life&born=1996-03-14&dx=20&dy=-60&size=140&w=1398&h=2034", 65247360],
  ["cal=life&born=1996-03-14&dx=20&dy=-60&size=140&w=750&h=1334", 804513767],
];

test.each(EARLIER)("%s looks the same as it always has", (query, checksum) => {
  const { pitch, strips, headline, caption, note } = layoutOf(design(query, ""), TODAY);
  const rows = strips.map(({ y, cells }) => ({ y, cells }));

  expect(Bun.hash.crc32(JSON.stringify({ pitch, strips: rows, headline, caption, note }))).toBe(
    checksum,
  );
});

describe.each(PHONES)("on a %s screen", (size) => {
  test.each(LOCKS)("every calendar stays clear with %s", (lock) => {
    for (const calendar of CALENDARS) {
      const wanted = design(`${calendar}&${lock}`, size);
      const { clock, widgets, free } = lockScreenOf(wanted);
      const { pitch, strips, headline, caption, note } = layoutOf(wanted, TODAY);
      const tops = [headline, ...strips, caption, note].flatMap((row) => (row ? [row.y] : []));
      const bottoms = [
        ...strips.map((strip) => strip.y + pitch),
        ...[headline, caption, note].flatMap((line) => (line ? [line.y + line.height] : [])),
      ];
      const top = Math.min(...tops) / wanted.h;
      const bottom = Math.max(...bottoms) / wanted.h;
      const slack = 1 / wanted.h;

      expect(top).toBeGreaterThanOrEqual(free.top - slack);
      expect(bottom).toBeLessThanOrEqual(free.bottom + slack);
      expect(top).toBeGreaterThan(clock.bottom);
      if (widgets) expect(bottom < widgets.top || top > widgets.bottom).toBe(true);

      const count = strips.reduce((sum, strip) => sum + strip.cells.length, 0);

      if (wanted.cal === "life") expect(count).toBe(wanted.years * 52);
    }
  });
});

test("a life keeps marks of 6 pixels or more in the shortest space", () => {
  for (const size of ["w=1206&h=2622", "w=1080&h=2340"]) {
    for (const lock of LOCKS) {
      const wanted = design(`cal=life&born=1996-03-14&line=1&${lock}`, size);

      expect(layoutOf(wanted, TODAY).pitch).toBeGreaterThanOrEqual(6);
    }
  }
});

test("the grid can still be dragged over a tall clock", () => {
  const wanted = design("cal=year&clock=tall&widgets=bottom&dy=-60");

  expect(layoutOf(wanted, TODAY).strips[0]?.y).toBeLessThan(
    lockScreenOf(wanted).clock.bottom * wanted.h,
  );
});
