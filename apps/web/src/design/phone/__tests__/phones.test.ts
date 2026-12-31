import { expect, test } from "bun:test";

import { phoneFrom } from "../from-screen";
import { phoneOfSize } from "../phones";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 10; K) Chrome/149.0.0.0 Mobile Safari/537.36";
const TABLET = "Mozilla/5.0 (Linux; Android 10; K) Chrome/149.0.0.0 Safari/537.36";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15";

test.each([
  ["an iPhone 15 Pro Max", IPHONE, [430, 932, 3], ["iphone-15-pro-max", "1290", "2796"]],
  ["one on its side", IPHONE, [932, 430, 3], ["iphone-15-pro-max", "1290", "2796"]],
  ["an iPhone 11", IPHONE, [414, 896, 2], ["iphone-11", "828", "1792"]],
  ["an iPhone nobody has listed", IPHONE, [500, 1100, 3], ["custom-iphone", "1500", "3300"]],
  ["a Pixel, whose units are rounded", ANDROID, [412, 915, 2.625], ["custom", "1080", "2400"]],
])("%s", (_name, userAgent, [width = 0, height = 0, density = 0], [phone, w, h]) => {
  expect(phoneFrom(userAgent, { width, height, density })).toMatchObject({ phone, w, h });
});

test("computers and tablets have to be asked", () => {
  for (const userAgent of [TABLET, MAC])
    expect(phoneFrom(userAgent, { width: 1440, height: 900, density: 2 })).toBeUndefined();
});

test.each([
  ["1290", "2796", false, "iphone-15-pro-max"],
  ["1080", "2340", false, "custom"],
  ["1080", "2340", true, "iphone-13-mini"],
  ["1000", "2100", true, "custom-iphone"],
])("a link for %s by %s pixels (iPhone settings: %p) is for %s", (w, h, hasLock, phone) => {
  expect(phoneOfSize(w, h, hasLock)).toBe(phone);
});
