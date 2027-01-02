import { describe, expect, test } from "bun:test";

import { layoutOf } from "../../drawing/layout";
import { day, design } from "../../testing/support";
import { lockScreenOf } from "../lock-screen";

const TODAY = day("2026-12-31");
const CALENDARS = [
  "cal=life&born=1996-03-14",
  "cal=life&born=1996-03-14&years=100&quote=1",
  "cal=life&born=1996-03-14&years=61",
  "cal=year&quote=1",
  "cal=year&group=months&quote=1",
  "cal=year&group=quarters&quote=1",
  "cal=year&span=quarter",
  "cal=year&span=month&quote=1",
  "cal=year&span=week",
  "cal=goal&title=Ship&from=2026-01-01&to=2030-01-01&quote=1",
  "cal=goal&title=Ship&from=2026-12-30&to=2026-12-31",
];
const PHONES = ["w=1206&h=2622", "w=1320&h=2868", "w=1080&h=2340", "w=1398&h=2034", "w=750&h=1334"];
const LOCKS = ["small", "regular", "tall&stretch=0", "tall&stretch=50", "tall"].flatMap((clock) =>
  ["none", "top", "bottom"].map((widgets) => `clock=${clock}&widgets=${widgets}`),
);

describe.each(PHONES)("on a %s screen", (size) => {
  test.each(LOCKS)("every calendar stays clear with %s", (lock) => {
    for (const calendar of CALENDARS) {
      const wanted = design(`${calendar}&${lock}`, size);
      const { clock, widgets, free } = lockScreenOf(wanted);
      const { pitch, strips, headline, caption, quote } = layoutOf(wanted, TODAY);
      const tops = [headline, ...strips, caption, ...quote].flatMap((row) => (row ? [row.y] : []));
      const bottoms = [
        ...strips.map((strip) => strip.y + pitch),
        ...[headline, caption, ...quote].flatMap((line) => (line ? [line.y + line.height] : [])),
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
      const wanted = design(`cal=life&born=1996-03-14&quote=1&${lock}`, size);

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
