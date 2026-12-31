import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { renderFlat } from "../../png/flat";
import { codec, day, decodePng, design } from "../../testing/support";
import { kernelOf } from "../kernel";

const module = new WebAssembly.Module(readFileSync(join(import.meta.dir, "../kernel.wasm")));
const drawFlat = kernelOf(module);

const CALENDARS = [
  "cal=life&born=1996-03-14",
  "cal=life&born=2026-12-31&years=60",
  "cal=year",
  "cal=year&group=months",
  "cal=year&group=quarters",
  "cal=goal&title=Ångström ĽE’s “Tour”&from=2026-11-01&to=2027-03-14",
  "cal=goal&title=WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW&from=2023-01-01&to=2027-01-01",
  "cal=goal&title=Tomorrow&from=2026-12-31&to=2027-01-01&label=0",
];
const LOOKS = [
  "line=1",
  "mark=dot&now=outline&size=140&dx=60&dy=60&line=1&ink=ff000080",
  "mark=square&now=outline&size=61&dx=-60&dy=-60",
  "mark=diamond&size=40",
];
const SIZES = ["w=320&h=568", "w=1081&h=2401", "w=2200&h=2860", "w=2200&h=3600"];

test.each(SIZES)("the kernel draws the same pixels as renderFlat at %s", (size) => {
  for (const calendar of CALENDARS) {
    for (const look of LOOKS) {
      const wanted = design(`${calendar}&${look}`, size);

      for (const today of [day("2026-12-31"), day("2027-01-01"), day("2024-02-29")]) {
        const png = Buffer.from(drawFlat(wanted, today));
        const drawn = decodePng([png]);
        const expected = decodePng(renderFlat(wanted, today, codec.deflate));

        expect(drawn).toMatchObject({ width: wanted.w, height: wanted.h });
        expect(drawn.raw.equals(expected.raw)).toBe(true);
      }
    }
  }
});

test("a drawing that fails leaves nothing behind in the next one", () => {
  const wanted = design("cal=life&born=1996-03-14&line=1");
  const today = day("2026-12-31");
  const before = Buffer.from(drawFlat(wanted, today));

  expect(() => drawFlat({ ...wanted, h: 1_000_000_000 }, today)).toThrow();
  expect(Buffer.from(drawFlat(wanted, today)).equals(before)).toBe(true);
});
