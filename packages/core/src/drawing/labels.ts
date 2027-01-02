import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import type { TRecord } from "../calendar/record";
import { ownWords, type IQuote } from "../text/quotes";
import type { ITextLine } from "../text/text";
import type { ILayout } from "./layout";
import { progressOf } from "../calendar/progress";

/** Text in one of the design's colors. */
interface ISpan {
  text: string;
  color: "lived" | "today" | "ink";
}

export interface ILabel {
  line: ITextLine;
  /** A second one starts with a space, where its color takes over. */
  spans: readonly [first: ISpan, second?: ISpan | undefined];
}

export function labelsOf(
  design: TDesign,
  today: TDay,
  layout: ILayout,
  daily: IQuote | undefined,
  record?: TRecord,
): ILabel[] {
  const { headline, count, share } = progressOf(design, today, record);
  const quote = design.quote === "own" ? ownWords(design.note) : daily;
  const labels: ILabel[] = [];

  const add = (line: ITextLine | undefined, ...[first, second]: (ISpan | undefined)[]) => {
    if (line && first) labels.push({ line, spans: [first, second] });
  };
  const span = (color: ISpan["color"], text: string | undefined) =>
    text ? { text, color } : undefined;

  add(layout.headline, span("ink", headline));

  if (count) add(layout.caption, span("today", count), span("ink", share && ` · ${share}`));
  else add(layout.caption, span("ink", share));

  for (const [row, line] of layout.quote.entries()) {
    if (row === quote?.lines.length) add({ ...line, face: "author" }, span("today", quote.author));
    else add(line, span("lived", quote?.lines[row]));
  }

  return labels;
}
