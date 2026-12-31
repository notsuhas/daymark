import { describe, expect, test } from "bun:test";

import { drawBands } from "../../drawing/bands";
import { renderFlat } from "../flat";
import { layoutOf } from "../../drawing/layout";
import { bakePhoto } from "../../photo/bake";
import { composePhoto, readPack } from "../../photo/pack";
import { unfilterRows } from "../sub-filter";
import { codec, day, decodePng, design } from "../../testing/support";

const DESIGNS = [
  "cal=life&born=1996-03-14",
  "cal=life&born=1996-03-14&years=100&mark=dot",
  "cal=year",
  "cal=year&group=months&mark=square",
  "cal=year&group=quarters&mark=diamond",
  "cal=goal&title=Lisbon half marathon&from=2026-11-01&to=2027-03-14",
  "cal=life&born=1996-03-14&line=1&dx=-60&dy=60&size=140",
  "cal=year&group=months&line=1&dx=40&dy=-50&size=40&now=outline&ahead=ffffff40",
  "cal=goal&title=Tomorrow&from=2026-12-31&to=2027-01-01&label=0",
  "cal=goal&title=WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW&from=2023-01-01&to=2027-01-01",
];
const SIZES = ["w=750&h=1334", "w=1320&h=2868", "w=1081&h=2401"];

describe("every design at every size", () => {
  for (const query of DESIGNS) {
    test.each(SIZES)(`${query} at %s`, (size) => {
      const wanted = design(query, size);
      const layout = layoutOf(wanted, day("2026-12-31"));
      const cells = layout.strips.flatMap((strip) => strip.cells);
      const png = decodePng(renderFlat(wanted, day("2026-12-31"), codec.deflate));

      expect(png).toMatchObject({ width: wanted.w, height: wanted.h });
      expect(png.raw.length).toBe((1 + wanted.w) * wanted.h);
      expect(layout.pitch).toBeGreaterThanOrEqual(3);
      expect(cells.map((cell) => cell.index).sort((a, b) => a - b)).toEqual([...cells.keys()]);

      for (const { x } of cells) {
        expect(x >= 0 && x + layout.pitch <= wanted.w).toBe(true);
      }
    });
  }
});

test("bands cover the wallpaper once with no overlap", () => {
  const wanted = design("cal=goal&title=Ship&from=2026-01-01&to=2026-12-31");
  let y = 0;

  for (const band of drawBands(wanted, day("2026-06-01"))) {
    expect(band.y).toBe(y);
    y += band.height;
  }

  expect(y).toBe(wanted.h);
});

test("every month keeps its last day", () => {
  const wanted = design("cal=year&group=months&mark=square");
  const today = day("2026-12-31");
  const { strips, pitch } = layoutOf(wanted, today);
  const bands = new Map(drawBands(wanted, today).map((band) => [band.y, band]));
  const middle = pitch >> 1;
  const bare = strips.flatMap(({ y, cells }) =>
    cells.filter(({ x }) => !bands.get(y)?.pixels?.[middle * wanted.w + x + middle]),
  );

  expect(bare).toEqual([]);
});

describe("photo wallpapers", () => {
  const photoOf = (width: number, height: number) =>
    Uint8ClampedArray.from({ length: width * height * 4 }, (_, i) =>
      i % 4 === 3 ? 255 : (i * 7 + (i >> 9)) % 120,
    );

  const packFor = (query: string) => {
    const wanted = design(query);
    const parts = bakePhoto(photoOf(wanted.w, wanted.h), wanted, codec.deflate);

    return Buffer.concat(parts);
  };

  const open = (packed: Uint8Array) => readPack(new Uint8Array(packed).buffer);

  /** Marks drawn over the photo, found by comparing the result to the photo itself. */
  const markedCells = (query: string, today: string) => {
    const wanted = design(query);
    const pack = open(packFor(query));

    if (!pack) throw new Error("The pack should be readable");

    const png = decodePng(composePhoto(pack, day(today), codec));
    const rgb = unfilterRows(png.raw, wanted.w, wanted.h);
    const { strips, pitch } = layoutOf(wanted, day("2028-01-01"));
    const colorAt = (x: number, y: number) => {
      const at = ((y + (pitch >> 1)) * wanted.w + x + (pitch >> 1)) * 3;

      return Buffer.from(rgb.subarray(at, at + 3)).toString("hex");
    };

    return strips.flatMap((strip) => strip.cells.map((cell) => colorAt(cell.x, strip.y)));
  };
  const tally = (colors: string[]) => ({
    lived: colors.filter((color) => color === "dbe7ee").length,
    today: colors.filter((color) => color === "ffc53d").length,
    ahead: colors.filter((color) => color === "314a60").length,
  });

  test.each([
    ["cal=life&born=1996-03-14", "2026-12-31", { lived: 1601, today: 1, ahead: 3078 }],
    ["cal=year", "2026-12-31", { lived: 364, today: 1, ahead: 0 }],
    ["cal=year", "2027-01-01", { lived: 0, today: 1, ahead: 364 }],
    ["cal=year", "2028-12-31", { lived: 365, today: 1, ahead: 0 }],
    ["cal=year&group=months", "2027-03-01", { lived: 59, today: 1, ahead: 305 }],
    ["cal=year&group=months", "2028-02-29", { lived: 59, today: 1, ahead: 306 }],
    ["cal=year&group=quarters", "2027-04-01", { lived: 90, today: 1, ahead: 274 }],
  ])("%s on %s", (query, today, expected) => {
    expect(tally(markedCells(query, today))).toEqual(expected);
  });

  test("an outlined today shows the photo through its middle", () => {
    const colors = tally(markedCells("cal=year&mark=square&now=outline", "2026-07-01"));

    expect(colors).toEqual({ lived: 181, today: 0, ahead: 183 });
  });

  test("damaged packs are refused", () => {
    const packed = packFor("cal=year");

    expect(open(packed)).toBeDefined();
    expect(open(packed.subarray(0, packed.length - 1))).toBeUndefined();
    expect(open(packed.subarray(0, 40))).toBeUndefined();
    expect(open(Buffer.from("<html>not a pack</html>"))).toBeUndefined();
  });
});
