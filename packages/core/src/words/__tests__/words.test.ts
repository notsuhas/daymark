import { describe, expect, test } from "bun:test";

import { designFromQuery } from "../../calendar/design";
import { GLYPHS } from "../../text/glyphs.gen";
import { LANGUAGES, WORDS } from "../words";

const read = (query: string) => designFromQuery(new URLSearchParams(query));

describe.each(LANGUAGES)("the words in %s", (language) => {
  const words = WORDS[language];

  test("can all be drawn", () => {
    const counts = [0, 1, 2, 5, 21, 1234];
    const text = [
      words.goalToday,
      words.goalReached,
      ...words.lines,
      ...counts.flatMap((count) => [
        words.weeks(count),
        words.weekOf(count, 4680),
        words.daysLeft(count, 2027),
        words.lastDay(2027),
        words.startsIn(count),
        words.daysToGo(count),
      ]),
    ].join("");

    expect(Array.from(text).filter((char) => !(char in GLYPHS))).toEqual([]);
  });

  test("explain a link that can't be used", () => {
    const base = `cal=goal&from=2026-01-01&to=2026-02-01&w=400&h=868&lang=${language}`;
    const { problems } = words;

    expect(read(`${base}&title=${"a".repeat(33)}`)).toMatchObject({
      message: problems.longTitle(32),
    });
    expect(read(`${base}&title=語`)).toMatchObject({ message: problems.titleLetters });
    expect(read(`${base}&title=Run&w=10`)).toMatchObject({ message: problems.size });
    expect(read(`${base}&title=Run&mark=star`)).toMatchObject({ message: problems.link });
  });
});

test("a link in an unknown language is refused", () => {
  expect(read("cal=year&w=400&h=868&lang=xx")).toMatchObject({ ok: false, field: "lang" });
});
