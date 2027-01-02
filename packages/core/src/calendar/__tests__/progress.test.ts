import { describe, expect, test } from "bun:test";

import { dayInTimeZone } from "../dates";
import { activeDesign, progressOf, weekOfLife } from "../progress";
import { day, design } from "../../testing/support";

describe("today", () => {
  test("is the local date, not the UTC date", () => {
    const now = new Date("2026-12-31T20:00:00Z");

    expect(dayInTimeZone(now, "Asia/Kolkata")).toBe(day("2027-01-01"));
    expect(dayInTimeZone(now, "America/New_York")).toBe(day("2026-12-31"));
  });
});

describe("life", () => {
  test("starts a new row of 52 on every birthday", () => {
    const born = day("1996-03-14");

    expect(weekOfLife(born, born)).toBe(0);
    expect(weekOfLife(born, day("1997-03-13"))).toBe(51);
    expect(weekOfLife(born, day("1997-03-14"))).toBe(52);
    expect(weekOfLife(born, day("2026-03-14"))).toBe(30 * 52);
  });

  test("handles a February 29 birthday", () => {
    expect(weekOfLife(day("2000-02-29"), day("2001-02-28"))).toBe(51);
    expect(weekOfLife(day("2000-02-29"), day("2001-03-01"))).toBe(52);
  });

  test("fills the grid and stops after the last year", () => {
    const progress = progressOf(design("cal=life&born=1920-01-01&years=60"), day("2026-01-01"));

    expect(progress).toMatchObject({ total: 3120, lived: 3120, current: undefined });
  });

  test("shows an empty grid before birth", () => {
    const progress = progressOf(design("cal=life&born=2027-06-01"), day("2026-12-31"));

    expect(progress).toMatchObject({ lived: 0, current: undefined });
  });
});

describe("year", () => {
  test("starts again on January 1", () => {
    const year = design("cal=year");

    expect(progressOf(year, day("2026-12-31"))).toMatchObject({ total: 365, current: 364 });
    expect(progressOf(year, day("2027-01-01"))).toMatchObject({
      lived: 0,
      current: 0,
      count: "364d left",
      share: "0%",
    });
    expect(progressOf(year, day("2028-12-31"))).toMatchObject({ total: 366, current: 365 });
  });
});

describe("a shorter span", () => {
  test.each([
    [
      "week",
      "2027-01-03",
      { first: day("2026-12-28"), total: 7, current: 6, count: "Last day of the week" },
    ],
    ["week", "2027-01-04", { first: day("2027-01-04"), total: 7, current: 0, count: "6d left" }],
    [
      "month",
      "2028-02-29",
      { first: day("2028-02-01"), total: 29, count: "Last day of the month" },
    ],
    ["month", "2026-12-31", { first: day("2026-12-01"), total: 31, current: 30 }],
    ["quarter", "2026-12-01", { first: day("2026-10-01"), total: 92, current: 61 }],
  ])("of a %s on %s", (span, today, expected) => {
    expect(progressOf(design(`cal=year&span=${span}`), day(today))).toMatchObject(expected);
  });
});

describe("goal", () => {
  const goal = design("cal=goal&title=Ship it&from=2026-12-01&to=2026-12-31");

  test.each([
    ["2026-11-30", { count: "Starts in 1 day", lived: 0 }],
    ["2026-12-01", { count: "30d left", share: "0%", lived: 0 }],
    ["2026-12-30", { count: "1d left", share: "97%", lived: 29 }],
    ["2026-12-31", { count: "Today is the day", lived: 30 }],
    ["2027-01-01", { count: "You made it", lived: 31 }],
  ])("on %s it shows %p", (today, expected) => {
    expect(progressOf(goal, day(today))).toMatchObject({ headline: "Ship it", ...expected });
  });

  test("becomes the year view two days after the deadline", () => {
    expect(activeDesign(goal, day("2027-01-01")).cal).toBe("goal");
    expect(activeDesign(goal, day("2027-01-02")).cal).toBe("year");
  });
});
