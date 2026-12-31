import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import type { IQuote } from "../text/quotes";
import type { ITextLine } from "../text/text";
import type { ILayout } from "./layout";
import { progressOf } from "../calendar/progress";

export interface ILabel {
  line: ITextLine;
  text: string;
}

/** An author has the color of today's mark. */
export function colorOf({ face }: ITextLine): "ink" | "today" {
  return face === "author" ? "today" : "ink";
}

export function labelsOf(
  design: TDesign,
  today: TDay,
  layout: ILayout,
  quote: IQuote | undefined,
): ILabel[] {
  const { headline, caption } = progressOf(design, today);
  // Its lines start under the marks, or together a little earlier when the longest needs that.
  const inset = (quote?.width ?? 0) * design.w;
  const labels = [
    { line: layout.headline, text: headline },
    { line: layout.caption, text: caption },
    ...layout.quote.map((place, row) => {
      const line = { ...place, x: Math.max(place.left, Math.min(place.x, place.right - inset)) };
      const isAuthor = row === quote?.lines.length;

      return isAuthor
        ? { line: { ...line, face: "author" as const }, text: quote?.author }
        : { line, text: quote?.lines[row] };
    }),
  ];

  return labels.flatMap(({ line, text }) => (line && text ? [{ line, text }] : []));
}
