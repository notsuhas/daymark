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
      ...counts.flatMap((count) => [
        words.weeks(count),
        words.daysLeft(count),
        words.percent(count / 1234),
        words.percentOfLife(count / 1234, 90),
        ...(["year", "quarter", "month", "week"] as const).map((span) => words.lastDay(span, 2027)),
        words.dateIn("Mum", count),
        words.startsIn(count),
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
    expect(read(`${base}&title=Run&clock=huge`)).toMatchObject({ message: problems.link });
  });
});
