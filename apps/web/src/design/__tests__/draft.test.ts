/// <reference lib="dom" />
import { DEVICES, formatDay } from "@daymark/core";
import { describe, expect, test } from "bun:test";

import {
  FOLLOW_PHONE,
  TIME_ZONE,
  addressOf,
  designOf,
  draftFromAddress,
  CUSTOM_PHONES,
  phoneFields,
  platformOf,
  previewOf,
  todayHere,
  type IDraft,
} from "../draft";

function open(address: string): IDraft {
  const { pathname, search } = new URL(address, "https://daymark.test");

  return draftFromAddress({ pathname, search });
}

const blank = open("/");

describe("the address", () => {
  test("starts on a life calendar for a listed phone", () => {
    const phone = DEVICES.find((device) => device.id === blank.phone);

    expect(blank.cal).toBe("life");
    expect(phone).toMatchObject({ width: Number(blank.w), height: Number(blank.h) });
  });

  test.each(["life", "year", "goal"] as const)("/%s picks the calendar", (cal) => {
    expect(open(`/${cal}`)).toEqual({ ...blank, cal });
    expect(addressOf({ ...blank, cal })).toBe(`/${cal}`);
  });

  test("the path wins over a calendar in the query", () => {
    expect(open("/goal?cal=year").cal).toBe("goal");
    expect(open("/?cal=year").cal).toBe("year");
  });

  test.each([
    ["/nowhere", blank],
    ["/life?group=decades&mark=star&now=glowing&label=2&line=yes&clock=huge&widgets=left", blank],
    ["/life?tz=Mars/Olympus", blank],
    ["/life?constructor=1&__proto__=2&unknown=3", blank],
  ])("%s falls back to the defaults", (address, expected) => {
    expect(open(address)).toEqual(expected);
  });

  test("only what differs from the defaults is kept", () => {
    expect(addressOf({ ...blank, years: "90", mark: "square" })).toBe("/life?mark=square");
  });

  test("every field survives a round trip", () => {
    const draft: IDraft = {
      cal: "goal",
      born: "1996-03-14",
      years: "80",
      group: "quarters",
      title: "50% off & más = +1?",
      from: "2026-11-01",
      to: "2027-03-14",
      phone: "custom",
      tz: "Pacific/Auckland",
      w: "1000",
      h: "2000",
      mark: "diamond",
      now: "outline",
      ground: "010203",
      lived: "11223344",
      today: "aabbcc",
      ahead: "ffffff40",
      ink: "0a0b0c",
      label: "0",
      line: "1",
      clock: "tall",
      stretch: "40",
      widgets: "bottom",
      dx: "-12.5",
      dy: "7",
      size: "85",
    };

    expect(open(addressOf(draft))).toEqual(draft);
  });

  test("a cleared field stays cleared", () => {
    expect(open(addressOf({ ...blank, cal: "goal", to: "" })).to).toBe("");
  });
});

describe("a birthday", () => {
  test.each([TIME_ZONE, FOLLOW_PHONE])("in the future gives no link (time zone %p)", (tz) => {
    const life = { ...blank, cal: "life", tz } as const;

    expect(designOf({ ...life, born: "2990-03-14" })).toMatchObject({ ok: false, field: "born" });
    expect(designOf({ ...life, born: formatDay(todayHere()) }).ok).toBe(true);
  });

  test("doesn't matter to the other calendars", () => {
    expect(designOf({ ...blank, cal: "year", born: "2990-03-14" }).ok).toBe(true);
  });
});

describe("the time zone", () => {
  test("goes into the link", () => {
    expect(designOf({ ...blank, cal: "year", tz: "Pacific/Auckland" })).toMatchObject({
      design: { tz: "Pacific/Auckland" },
    });
  });

  test("stays out of the link when it follows the phone", () => {
    const parsed = designOf({ ...blank, cal: "year", tz: FOLLOW_PHONE });

    expect(parsed.ok && parsed.design.tz).toBeUndefined();
  });

  test("ignores a zone that doesn't exist", () => {
    expect(open("/year?tz=Mars/Base").tz).toBe(TIME_ZONE);
  });
});

describe("the phone", () => {
  const deviceOf = (platform: "iphone" | "android") => {
    const device = DEVICES.find((candidate) => candidate.platform === platform);

    if (!device) throw new Error(`There should be a listed ${platform}`);

    return device;
  };

  test("brings its own screen size and platform", () => {
    const { id, width, height } = deviceOf("android");

    expect(phoneFields(deviceOf("android").id)).toMatchObject({
      phone: id,
      w: String(width),
      h: String(height),
    });
    expect(platformOf(id)).toBe("android");
    expect(platformOf(blank.phone)).toBe("iphone");
  });

  test("keeps the lock screen settings for an iPhone that isn't listed", () => {
    const tall = { ...blank, clock: "tall", widgets: "bottom" } satisfies IDraft;

    expect(platformOf(CUSTOM_PHONES.iphone)).toBe("iphone");
    expect({ ...tall, ...phoneFields(CUSTOM_PHONES.iphone) }).toEqual({
      ...tall,
      phone: CUSTOM_PHONES.iphone,
    });
    expect({ ...tall, ...phoneFields(CUSTOM_PHONES.android) }).toMatchObject({
      phone: CUSTOM_PHONES.android,
      clock: "regular",
      widgets: "none",
    });
  });

  test("keeps the clock and widgets between iPhones, and drops them on Android", () => {
    const tall = { ...blank, clock: "tall", widgets: "bottom" } satisfies IDraft;

    expect({ ...tall, ...phoneFields(deviceOf("iphone").id) }).toMatchObject({
      clock: "tall",
      widgets: "bottom",
    });
    expect({ ...tall, ...phoneFields(deviceOf("android").id) }).toMatchObject({
      clock: "regular",
      widgets: "none",
    });
  });
});

describe("the preview", () => {
  const today = formatDay(todayHere());

  test.each([
    ["no birthday", { cal: "life" }],
    ["a half-typed birthday", { cal: "life", born: "1996-" }],
    ["no goal name", { cal: "goal", title: "  " }],
    ["a goal name that's too long", { cal: "goal", title: "W".repeat(60) }],
    ["a deadline before its start", { cal: "goal", title: "Ship", from: today, to: "2020-01-01" }],
    ["no dates", { cal: "goal", title: "Ship", from: "", to: "" }],
    ["a half-typed screen size", { cal: "year", phone: "custom", w: "10", h: "2000" }],
    ["no screen size", { cal: "year", phone: "custom", w: "", h: "" }],
    ["a wide screen", { cal: "year", phone: "custom", w: "2000", h: "1000" }],
    ["a broken color", { cal: "year", ground: "zzz" }],
    ["a grid moved off the screen", { cal: "year", dx: "900" }],
    ["a clock stretched too far", { cal: "year", clock: "tall", stretch: "900" }],
  ] satisfies [string, Partial<IDraft>][])("still shows something with %s", (_, change) => {
    expect(previewOf({ ...blank, ...change })).toMatchObject({
      ok: true,
      design: { cal: change.cal },
    });
  });

  test("shows a finished form as it is", () => {
    const draft = { ...blank, cal: "goal", title: "Ship", mark: "dot" } satisfies IDraft;

    expect(previewOf(draft)).toMatchObject({
      ok: true,
      design: { title: "Ship", mark: "dot", from: draft.from, to: draft.to },
    });
  });
});
