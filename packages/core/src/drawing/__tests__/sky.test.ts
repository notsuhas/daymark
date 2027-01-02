import { expect, test } from "bun:test";

import { day, design } from "../../testing/support";
import { sceneOf } from "../bands";
import { moonPhase } from "../sky";

test("the moon is new and full when the real one is", () => {
  // From the US Naval Observatory: new on January 7 and full on January 22, 2027.
  expect(Math.abs(((moonPhase(day("2027-01-07") + 0.85) + 0.5) % 1) - 0.5)).toBeLessThan(0.03);
  expect(Math.abs(moonPhase(day("2027-01-22") + 0.5) - 0.5)).toBeLessThan(0.03);
});

test("every night has another picture, which stays clear of the calendar", () => {
  const wanted = design("cal=goal&title=Run&from=2027-01-01&to=2027-12-31&quote=1&sky=1");
  const pictures = new Set<string>();

  for (let night = 0; night < 30; night++) {
    const { sky, strips, labels, pitch } = sceneOf(wanted, day("2027-02-01") + night, {});
    const rows = sky?.rows ?? [];
    const top = Math.min(...strips.map(({ y }) => y), ...labels.map(({ line }) => line.y));
    const bottom = Math.max(
      ...strips.map(({ y }) => y + pitch),
      ...labels.map(({ line }) => line.y + line.height),
    );

    expect(rows.length).toBeGreaterThan(5);

    for (const { y } of rows) {
      const isClear = y + (sky?.pitch ?? 0) <= top || y >= bottom;

      expect(isClear && y >= 0 && y + (sky?.pitch ?? 0) <= wanted.h).toBe(true);
    }

    pictures.add(JSON.stringify(rows));
  }

  expect(pictures.size).toBe(30);
});
