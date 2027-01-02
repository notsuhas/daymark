import { progressOf } from "@daymark/core";
import { renderToStaticMarkup } from "react-dom/server";

import { sampleRecord } from "../../preview/sample-record";
import { Home } from "../home";
import { SAMPLE_DAY, SAMPLES } from "./samples";

const TWO_YEARS = 2 * 366;
const RECORD = sampleRecord(SAMPLE_DAY);
/** Someone past the end of the calendar gets a caption with other words in it. */
const OLDEST = { ...SAMPLES.life, born: "1900-01-01" };

export function renderHome(): string {
  return renderToStaticMarkup(<Home />);
}

/**
 * Every character the wallpapers on the front page can show, whatever the day. Names of chapters
 * and dates with other letters would count as wrong.
 */
export function lettersOf(): string {
  const days = Array.from({ length: TWO_YEARS }, (_, day) => SAMPLE_DAY + day);
  const texts = Object.values({ ...SAMPLES, oldest: OLDEST }).flatMap((design) =>
    days.map((day) => {
      const { headline = "", count = "", share = "" } = progressOf(design, day, RECORD);

      return `${headline}${count} · ${share}`;
    }),
  );

  const names = Object.values(SAMPLES).flatMap((design) => [
    ...("chapters" in design ? [design.chapters] : []),
    ...("dates" in design ? [design.dates] : []),
  ]);

  return [...new Set(`0123456789${[...texts, ...names].join("")}`)].toSorted().join("");
}
