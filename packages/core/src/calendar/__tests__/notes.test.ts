import { expect, test } from "bun:test";

import { inksOf, INK } from "../../drawing/inks";
import { stretchesOf } from "../../drawing/stretches";
import { day, design } from "../../testing/support";
import { parseChapters, writeChapters } from "../chapters";
import { progressOf } from "../progress";
import { readRecord } from "../record";

const RUN = "cal=goal&title=Run&from=2027-01-01&to=2027-01-31&track=wins";
const RECORD = readRecord({
  "2026-12-31": { result: "win", distance: 50 },
  "2027-01-03": { result: "win", distance: 2 },
  "2027-01-04": { result: "loss", distance: 10 },
  "2027-01-06": { result: "win", distance: 4 },
  "2027-01-07": { distance: 6.25 },
});

/** The color of each mark, up to and including today's. */
function colorsOn(query: string, today: string): number[] {
  const wanted = design(query);
  const stretches = stretchesOf(wanted, progressOf(wanted, day(today), RECORD), RECORD);
  const ends = stretches.slice(0, -1);

  return ends.flatMap(({ until, ink }, i) =>
    Array.from({ length: until - (ends[i - 1]?.until ?? 0) }, () => ink),
  );
}

test("a promise counts days without a note as missed, from the first note on", () => {
  const { quiet, loss, win, today } = INK;

  expect(colorsOn(RUN, "2027-01-08")).toEqual([quiet, quiet, win, loss, loss, win, loss, today]);
  expect(progressOf(design(RUN), day("2027-01-08"), RECORD)).toMatchObject({
    count: "23d left",
    share: "kept 2 of 5",
  });
});

test("a year leaves days without a note open, and ignores other years", () => {
  const { quiet, loss, win } = INK;

  const colors = colorsOn("cal=year&track=wins", "2027-01-06");

  expect(colors).toEqual([quiet, quiet, win, loss, quiet, win]);
  expect(progressOf(design("cal=year&track=wins"), day("2027-01-06"), RECORD)).toMatchObject({
    count: "2 wins",
    share: "1 loss",
  });
});

test("longer distances are brighter, and the caption adds them up", () => {
  const year = "cal=year&track=distance";
  const steps = colorsOn(year, "2027-01-07").map((ink) => ink - INK.distance);
  const rest = INK.quiet - INK.distance;

  expect(steps).toEqual([rest, rest, 0, 3, rest, 1, 2]);
  expect(progressOf(design(year), day("2027-01-08"), RECORD)).toMatchObject({
    count: "22.3 km",
    share: "6.3 km yesterday",
  });
  expect(progressOf(design(`${year}&unit=mi`), day("2027-01-09"), RECORD).count).toBe("13.8 mi");
});

test("without notes, the usual caption stays", () => {
  expect(progressOf(design("cal=year&track=wins"), day("2027-01-02"))).toMatchObject({
    count: "363d left",
  });
});

test("chapters color a life from the week they start in", () => {
  const chapters = writeChapters([
    { name: "Work", from: "2002-01-01", color: "3ddc97" },
    { name: "School~;", from: "2001-01-01", color: "4c8dff" },
  ]);
  const query = `cal=life&born=2000-01-01&chapters=${encodeURIComponent(chapters)}`;
  const colors = colorsOn(query, "2003-01-01");

  expect(colors.slice(0, 52)).toEqual(Array.from({ length: 52 }, () => INK.lived));
  expect(colors[52]).toBe(INK.chapter);
  expect(colors[104]).toBe(INK.chapter + 1);
  expect(inksOf(design(query)).slice(INK.chapter)).toEqual(["4c8dff", "3ddc97"]);
  expect(progressOf(design(query), day("2001-06-01")).count).toBe("School");
});

test.each([
  "School",
  "School~2001-02-30~4c8dff",
  "~2001-01-01~4c8dff",
  "A~2001-01-01~red",
  "A~2001-01-01~4c8dff;",
])("%j isn't a list of chapters", (text) => expect(parseChapters(text)).toBeUndefined());
