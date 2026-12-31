import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import type { ITextLine } from "../text/text";
import type { ILayout } from "./layout";
import { lineFor } from "../calendar/lines";
import { progressOf } from "../calendar/progress";

export interface ILabel {
  line: ITextLine;
  text: string;
}

export function labelsOf(design: TDesign, today: TDay, layout: ILayout): ILabel[] {
  const { headline, caption } = progressOf(design, today);
  const labels = [
    { line: layout.headline, text: headline ?? "" },
    { line: layout.caption, text: caption },
    { line: layout.note, text: lineFor(today) },
  ];

  return labels.flatMap(({ line, text }) => (line ? [{ line, text }] : []));
}
