import { expect, test } from "bun:test";

import { DEVICES } from "../devices";

test("no two phones share an id or a name", () => {
  expect(new Set(DEVICES.map(({ id }) => id)).size).toBe(DEVICES.length);
  expect(new Set(DEVICES.map(({ name }) => name)).size).toBe(DEVICES.length);
});

test("every screen is a portrait size that a phone can have", () => {
  const isPossible = (side: number, min: number, max: number) =>
    Number.isInteger(side) && side >= min && side <= max;
  const wrong = DEVICES.filter(
    ({ width, height }) =>
      height <= width || !isPossible(width, 720, 1600) || !isPossible(height, 1300, 3400),
  );

  expect(wrong).toEqual([]);
});
