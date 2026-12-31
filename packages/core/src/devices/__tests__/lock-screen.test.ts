import { expect, test } from "bun:test";

import { design } from "../../testing/support";
import { lockScreenOf } from "../lock-screen";

const lockOf = (query: string) => lockScreenOf(design(`cal=year&${query}`));

test("a tall clock grows with its stretch, starting at the regular size", () => {
  const bottoms = [0, 25, 50, 75, 100].map(
    (stretch) => lockOf(`clock=tall&stretch=${stretch}`).clock.bottom,
  );

  expect(lockOf("clock=tall&stretch=0")).toEqual(lockOf(""));
  expect(bottoms).toEqual(bottoms.toSorted((a, b) => a - b));
  expect(bottoms.at(-1)).toBeCloseTo(0.539);
});

test("widgets go to the bottom once the clock is stretched, like on iOS", () => {
  expect(lockOf("clock=tall&stretch=1&widgets=top").widgets).toEqual(
    lockOf("widgets=bottom").widgets,
  );
  expect(lockOf("clock=tall&stretch=0&widgets=top").widgets).toEqual(lockOf("widgets=top").widgets);
});
