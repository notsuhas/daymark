/// <reference lib="dom" />
import { DEVICES, formatDay } from "@daymark/core";
import { describe, expect, test } from "bun:test";

import {
  FOLLOW_PHONE,
  TIME_ZONE,
  addressOf,
  designOf,
  draftFromAddress,
  previewOf,
  todayHere,
  type IDraft,
} from "../draft";
import { CUSTOM_PHONES, phoneFields, platformOf } from "../phone/phones";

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

  test.each([
    ["/nowhere", blank],
    ["/life?group=decades&label=2&quote=yes&clock=huge&widgets=left", blank],
    ["/life?tz=Mars/Olympus", blank],
    ["/life?constructor=1&__proto__=2&unknown=3", blank],
  ])("%s falls back to the defaults", (address, expected) => {
    expect(open(address)).toEqual(expected);
  });

  test("only what differs from the defaults is kept", () => {
    expect(addressOf({ ...blank, years: "90", quote: "1" })).toBe("/life?quote=1");
  });

  test("every field survives a round trip", () => {
    const draft: IDraft = {
      cal: "goal",
      born: "1996-03-14",
      years: "80",
      chapters: "School~2002-06-01~4c8dff",
      span: "month",
      group: "quarters",
      title: "50% off & más = +1?",
      from: "2026-11-01",
      to: "2027-03-14",
      dates: "Anna~1998-01-20~3ddc97",
      phone: "custom",
      tz: "Pacific/Auckland",
      w: "1000",
      h: "2000",
      ground: "010203",
      lived: "11223344",
      today: "aabbcc",
      ahead: "ffffff40",
      ink: "0a0b0c",
      label: "0",
      quote: "own",
      note: "Call Mum & sleep",
      track: "wins",
      unit: "mi",
      win: "00ff00",
      loss: "ff0000",
      sky: "1",
      clock: "tall",
      stretch: "40",
      widgets: "bottom",
      dx: "-12.5",
      dy: "7",
      size: "85",
      slot: "2",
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
});

describe("the preview", () => {
  const today = formatDay(todayHere());

  test.each([
    ["no birthday", { cal: "life" }],
    ["no goal name", { cal: "goal", title: "  " }],
    ["a deadline before its start", { cal: "goal", title: "Ship", from: today, to: "2020-01-01" }],
    ["no screen size", { cal: "year", phone: "custom", w: "", h: "" }],
    ["a broken color", { cal: "year", ground: "zzz" }],
    ["a grid moved off the screen", { cal: "year", dx: "900" }],
  ] satisfies [string, Partial<IDraft>][])("still shows something with %s", (_, change) => {
    expect(previewOf({ ...blank, ...change })).toMatchObject({
      ok: true,
      design: { cal: change.cal },
    });
  });
});
