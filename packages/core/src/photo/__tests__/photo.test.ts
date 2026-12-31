import { expect, test } from "bun:test";

import type { TDesign } from "../../calendar/design";
import { paletteOf, renderFlat } from "../../png/flat";
import {
  day,
  decodePng,
  deflate,
  design,
  LONG_QUOTE,
  tools,
  unfilterRows,
} from "../../testing/support";
import { bakePhoto } from "../bake";
import { composePhoto, readPack } from "../pack";

function packOf(wanted: TDesign) {
  const pixels = new Uint8ClampedArray(wanted.w * wanted.h * 4);
  const pack = readPack(new Uint8Array(Buffer.concat(bakePhoto(pixels, wanted, deflate))).buffer);

  if (!pack) throw new Error("Invalid baked pack");

  return pack;
}

/** The largest color difference to the flat wallpaper, for a photo as black as the ground. */
function differenceTo(wanted: TDesign, pack: ReturnType<typeof packOf>, date: string): number {
  const flat = decodePng(renderFlat(wanted, day(date), deflate, LONG_QUOTE));
  const photo = decodePng(composePhoto(pack, day(date), tools, LONG_QUOTE));
  const rgb = unfilterRows(photo.raw, wanted.w, wanted.h);
  const palette = paletteOf(wanted);
  let most = 0;

  for (let pixel = 0; pixel < wanted.w * wanted.h; pixel++) {
    const index = flat.raw[pixel + 1 + Math.floor(pixel / wanted.w)] ?? 0;

    for (let channel = 0; channel < 3; channel++) {
      const expected = palette[index * 3 + channel] ?? 0;

      most = Math.max(most, Math.abs((rgb[pixel * 3 + channel] ?? 0) - expected));
    }
  }

  return most;
}

const YEAR_DATES = [
  "2027-01-01",
  "2027-02-10",
  "2027-02-28",
  "2027-03-31",
  "2027-06-30",
  "2027-07-31",
  "2027-12-31",
  "2028-01-01",
  "2028-02-29",
  "2028-03-01",
  "2028-12-31",
];
const LIFE_DATES = ["1999-01-01", "2000-02-29", "2027-01-01", "2027-02-27", "2095-01-01"];
const GOAL_DATES = [
  "2027-11-30",
  "2027-12-01",
  "2027-12-27",
  "2027-12-30",
  "2027-12-31",
  "2028-01-01",
  "2028-02-29",
  "2028-12-31",
  "2029-03-01",
  "2029-12-31",
];

test.each([
  ["cal=year&quote=1", YEAR_DATES],
  ["cal=year&group=months&mark=dot&now=outline", YEAR_DATES],
  ["cal=year&group=months&mark=diamond&quote=1", YEAR_DATES],
  ["cal=year&group=quarters&mark=square&today=ffc53d80", YEAR_DATES],
  ["cal=year&group=quarters&size=40&ahead=ffffff40", YEAR_DATES],
  ["cal=life&born=2000-02-29&quote=1&ink=ff000080", LIFE_DATES],
  ["cal=life&born=2000-02-29&size=140&now=outline", LIFE_DATES],
  [
    "cal=goal&title=Trip&from=2027-12-01&to=2027-12-30&quote=1&now=outline&size=140&dx=60",
    GOAL_DATES,
  ],
  ["cal=goal&title=Trip&from=2027-12-01&to=2027-12-30&mark=dot&label=0", GOAL_DATES],
])("a black photo looks like the flat wallpaper every day: %s", (query, dates) => {
  const wanted = design(`${query}&ground=000000`);
  const pack = packOf(wanted);

  for (const date of dates)
    expect([date, differenceTo(wanted, pack, date) <= 1]).toEqual([date, true]);
});

test("bands of the largest photo fit in the kernel", () => {
  const wanted = design(
    "cal=goal&title=Trip&from=2027-12-01&to=2027-12-02&size=140&ground=000000",
    "w=2200&h=2860",
  );

  expect(differenceTo(wanted, packOf(wanted), "2027-12-01")).toBeLessThanOrEqual(1);
});
