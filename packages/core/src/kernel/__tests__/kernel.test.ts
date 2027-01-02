import { expect, test } from "bun:test";

import type { IDayRecord } from "../../calendar/record";
import { renderFlat } from "../../png/flat";
import { day, decodePng, deflate, design, drawing, LONG_QUOTE } from "../../testing/support";

const LIFE = Array.from({ length: 7 }, (_, i) => `Part ${i}~${2000 + i * 4}-02-03~${i}c8dff`).join(
  ";",
);
const CALENDARS = [
  "cal=life&born=1996-03-14",
  "cal=life&born=2026-12-31&years=60",
  "cal=year",
  "cal=year&group=months",
  "cal=year&group=quarters",
  "cal=goal&title=Ångström ĽE’s “Tour”&from=2026-11-01&to=2027-03-14",
  "cal=goal&title=WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW&from=2023-01-01&to=2027-01-01",
  "cal=year&track=wins&sky=1",
  "cal=year&group=months&track=distance&unit=mi&sky=1",
  `cal=life&born=1996-03-14&sky=1&chapters=${LIFE}`,
  "cal=goal&title=Run&from=2023-01-01&to=2027-02-01&track=wins&sky=1",
  "cal=year&span=month&quote=own&note=Call Mum",
  "cal=year&span=quarter&sky=1&dates=Anna~1998-02-14~3ddc97;Leap~2000-02-29~4c8dff",
  "cal=goal&title=Tomorrow&from=2026-12-31&to=2027-01-01&label=0",
];
/** Notes on every kind of day, next to days without any. */
const DAILY = {
  quote: LONG_QUOTE,
  record: new Map(
    Array.from({ length: 1400 }, (_, i): [number, IDayRecord] => [
      day("2027-01-01") - i,
      {
        result: (["win", "loss", undefined, "win"] as const)[(i * 7) % 4],
        distance: i % 3 ? (i * 37) % 23 : undefined,
      },
    ]),
  ),
};
const LOOKS = [
  "quote=1",
  "size=140&dx=60&dy=60&quote=1&ink=ff000080",
  "size=61&dx=-60&dy=-60",
  "size=40",
];
const SIZES = ["w=320&h=568", "w=1081&h=2401", "w=2200&h=2860", "w=2200&h=3600"];

test.each(SIZES)(
  "the kernel draws the same pixels as renderFlat at %s",
  (size) => {
    for (const calendar of CALENDARS) {
      for (const look of LOOKS) {
        const wanted = design(`${calendar}&${look}`, size);

        for (const today of [day("2026-12-31"), day("2027-01-01"), day("2024-02-29")]) {
          const png = Buffer.from(drawing.drawFlat(wanted, today, DAILY));
          const drawn = decodePng([png]);
          const expected = decodePng(renderFlat(wanted, today, deflate, DAILY));

          expect(drawn).toMatchObject({ width: wanted.w, height: wanted.h });
          expect(drawn.raw.equals(expected.raw)).toBe(true);
        }
      }
    }
  },
  30_000,
);

test("a drawing that fails leaves nothing behind in the next one", () => {
  const wanted = design("cal=life&born=1996-03-14&quote=1");
  const today = day("2026-12-31");
  const before = Buffer.from(drawing.drawFlat(wanted, today, DAILY));

  expect(() => drawing.drawFlat({ ...wanted, h: 1_000_000_000 }, today)).toThrow();
  expect(Buffer.from(drawing.drawFlat(wanted, today, DAILY)).equals(before)).toBe(true);
});
