import { expect, test } from "bun:test";

import { layoutOf } from "../../drawing/layout";
import { bakePhoto } from "../../photo/bake";
import { composePhoto, readPack } from "../../photo/pack";
import { codec, day, decodePng, design } from "../../testing/support";
import { unfilterRows } from "../sub-filter";
import { paletteOf, renderFlat } from "../flat";

test("at movement and scale limits, every row fits and labels stay clear of marks", () => {
  const today = day("2028-02-29");

  for (const cal of [
    "cal=life&born=2000-02-29&years=100",
    "cal=year&group=quarters",
    "cal=goal&title=Goal&from=2026-01-01&to=2030-01-01",
  ]) {
    for (const size of ["w=320&h=568", "w=320&h=3600", "w=2200&h=2860", "w=2200&h=3600"]) {
      for (const position of [
        "dx=60&dy=60&size=140",
        "dx=-60&dy=-60&size=140",
        "dx=60&dy=-60&size=40",
      ]) {
        const wanted = design(cal + "&line=1&" + position, size);
        const { pitch, strips, headline, caption, note } = layoutOf(wanted, today);
        let bottom = 0;

        for (const row of [headline, ...strips, caption, note]) {
          if (!row) continue;
          const height = "height" in row ? row.height : pitch;

          expect(row.y >= bottom && height > 0).toBe(true);
          bottom = row.y + height;
          if ("cells" in row)
            expect(row.cells.every(({ x }) => x >= 0 && x + pitch <= wanted.w)).toBe(true);
        }
        expect(bottom).toBeLessThanOrEqual(wanted.h);
      }
    }
  }
});

test("one baked goal matches the flat renderer before, during and after the year handoff", () => {
  const wanted = design(
    "cal=goal&title=Trip&from=2027-12-01&to=2027-12-30&line=1&ground=000000&now=outline&size=140&dx=60&dy=60",
  );
  const pixels = new Uint8ClampedArray(wanted.w * wanted.h * 4);
  const pack = readPack(
    new Uint8Array(Buffer.concat(bakePhoto(pixels, wanted, codec.deflate))).buffer,
  );
  const palette = paletteOf(wanted);

  if (!pack) throw new Error("Invalid baked pack");

  for (const date of ["2027-12-27", "2027-12-31", "2028-01-01", "2028-02-29", "2029-03-01"]) {
    const today = day(date);
    const flat = decodePng(renderFlat(wanted, today, codec.deflate));
    const photo = decodePng(composePhoto(pack, today, codec));
    const rgb = unfilterRows(photo.raw, wanted.w, wanted.h);
    let maxDelta = 0;

    for (let pixel = 0; pixel < wanted.w * wanted.h; pixel++) {
      const index = flat.raw[pixel + 1 + Math.floor(pixel / wanted.w)] ?? 0;

      for (let channel = 0; channel < 3; channel++) {
        const expected = palette[index * 3 + channel] ?? 0;

        maxDelta = Math.max(maxDelta, Math.abs((rgb[pixel * 3 + channel] ?? 0) - expected));
      }
    }

    expect(maxDelta).toBeLessThanOrEqual(1);
  }
});

test("tiny filled marks never blend with the ahead color underneath", () => {
  const wanted = design(
    "cal=life&born=2000-02-29&ground=000000&ahead=ff0000&today=00ff00&label=0&size=40",
  );
  const today = day("2000-02-29");
  const pixels = new Uint8ClampedArray(wanted.w * wanted.h * 4);
  const pack = readPack(
    new Uint8Array(Buffer.concat(bakePhoto(pixels, wanted, codec.deflate))).buffer,
  );
  const { pitch, strips } = layoutOf(wanted, today);
  const first = strips[0];
  const cell = first?.cells[0];

  if (!pack || !first || !cell) throw new Error("Missing first mark");

  const photo = decodePng(composePhoto(pack, today, codec));
  const rgb = unfilterRows(photo.raw, wanted.w, wanted.h);

  for (let y = first.y; y < first.y + pitch; y++) {
    for (let x = cell.x; x < cell.x + pitch; x++) expect(rgb[3 * (y * wanted.w + x)]).toBe(0);
  }
});
