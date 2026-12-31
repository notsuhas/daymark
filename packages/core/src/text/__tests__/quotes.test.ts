import { expect, test } from "bun:test";

import { quoteOn } from "../quotes";

const entry = (text: string, author = "Seneca") => ({ text, author });

test("a quote is split into even lines and typeset", () => {
  const text = "Men have made an idol of luck as an excuse for their own thoughtlessness.";

  expect(quoteOn([entry(text, "Democritus")], 0)).toEqual({
    width: expect.closeTo(0.64, 1),
    lines: ["Men have made an idol of luck as an", "excuse for their own thoughtlessness."],
    author: "DEMOCRITUS",
  });
  expect(quoteOn([entry(`Say "no" when you don't mean it.`)], 0)?.lines).toEqual([
    "Say “no” when you don’t mean it.",
  ]);
});

test("every quote gets its day before one repeats, with the authors mixed", () => {
  const list = [entry("a"), entry("b"), entry("c"), entry("d", "Zeno"), entry("e", "Zeno")];
  const week = [0, 1, 2, 3, 4, 5].map((day) => quoteOn(list, day));

  expect(new Set(week.slice(0, 5).map((quote) => quote?.lines[0])).size).toBe(5);
  expect(week[5]).toEqual(week[0]);
  expect(week.slice(0, 5).map((quote) => quote?.author)).toEqual([
    "SENECA",
    "ZENO",
    "SENECA",
    "ZENO",
    "SENECA",
  ]);
  expect(quoteOn(list, -1)).toEqual(quoteOn(list, 4));
});

test("entries that can't be drawn are skipped, and a broken list has no quote", () => {
  const bad = [
    null,
    { text: 7 },
    entry("unavoidable ".repeat(15)),
    entry("Know yourself 🙂"),
    entry("Γνῶθι σεαυτόν"),
    entry("Know yourself", "Σωκράτης"),
  ];

  expect(quoteOn([...bad, entry("Know yourself")], 3)?.lines).toEqual(["Know yourself"]);

  for (const list of [bad, [], {}, "404: Not Found", undefined])
    expect(quoteOn(list, 0)).toBeUndefined();
});
