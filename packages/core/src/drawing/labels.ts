import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import type { ITextLine } from "../text/text";
import type { ILayout } from "./layout";
import { progressOf } from "../calendar/progress";
import { WORDS } from "../words/words";

export interface ILabel {
  line: ITextLine;
  text: string;
}

export function labelsOf(design: TDesign, today: TDay, layout: ILayout): ILabel[] {
  const { headline, caption } = progressOf(design, today);
  const labels = [
    { line: layout.headline, text: headline ?? "" },
    { line: layout.caption, text: caption },
    { line: layout.note, text: lineFor(design, today) },
  ];

  return labels.flatMap(({ line, text }) => (line ? [{ line, text }] : []));
}

function lineFor(design: TDesign, today: TDay): string {
  const { lines } = WORDS[design.lang];

  return lines[((today % lines.length) + lines.length) % lines.length] ?? lines[0];
}
