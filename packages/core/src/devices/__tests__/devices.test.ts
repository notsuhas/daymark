import { describe, expect, test } from "bun:test";

import { DEVICES } from "../devices";

describe("DEVICES", () => {
  test("ids are unique and kebab-case", () => {
    const ids = DEVICES.map((device) => device.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toEqual([]);
  });

  test("names are unique", () => {
    expect(new Set(DEVICES.map((device) => device.name)).size).toBe(DEVICES.length);
  });

  test("every screen is portrait with whole pixels in sane bounds", () => {
    const wrong = DEVICES.filter(
      ({ width, height }) =>
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        height <= width ||
        width < 720 ||
        width > 1600 ||
        height < 1300 ||
        height > 3400,
    );

    expect(wrong).toEqual([]);
  });

  test.each(["iphone", "android"] as const)("has %s phones", (platform) => {
    expect(DEVICES.some((device) => device.platform === platform)).toBe(true);
  });
});
