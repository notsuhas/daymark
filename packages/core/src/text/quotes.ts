import type { TDay } from "../calendar/dates";
import { GLYPHS } from "./glyphs.gen";
import { UNITS, type TGlyphs } from "./outline";
import { SERIF } from "./serif.gen";

/** The space for a quote. The sizes are shares of the width of the wallpaper. */
export const QUOTE = { lines: 3, size: 0.037, width: 0.8 } as const;
/** Every phone fits the same words on a line, because the letters grow with the wallpaper. */
const MAX_WIDTH = (QUOTE.width / QUOTE.size) * UNITS;
const SPACE = SERIF[" "]?.[0] ?? 0;

export interface IQuote {
  lines: readonly string[];
  author: string;
  /** Of the longest line, as a share of the width of the wallpaper. */
  width: number;
}

interface ILine {
  text: string;
  width: number;
}

interface IEntry {
  text: string;
  author: string;
}

const MAX_TEXT = 200;
const MAX_AUTHOR = 40;

/**
 * The quote for a day, from a list that someone else keeps. Entries that are too long, or have
 * letters that the fonts don't, are left out.
 */
export function quoteOn(list: unknown, today: TDay): IQuote | undefined {
  if (!Array.isArray(list)) return undefined;

  const entries = spread(list.flatMap((entry: unknown) => readEntry(entry) ?? []));
  const entry = entries.at(today % entries.length);

  if (!entry) return undefined;

  const lines = balance(wordsOf(entry.text));

  return {
    lines: lines.map(({ text }) => text),
    author: entry.author,
    width: widestOf(lines) * (QUOTE.size / UNITS),
  };
}

function readEntry(value: unknown): IEntry | undefined {
  if (typeof value !== "object" || !value || !("text" in value && "author" in value))
    return undefined;
  if (typeof value.text !== "string" || typeof value.author !== "string") return undefined;
  if (value.text.length > MAX_TEXT || value.author.length > MAX_AUTHOR) return undefined;

  const text = value.text
    .trim()
    .replaceAll(/(^|\s)"/g, "$1“")
    .replaceAll('"', "”")
    .replaceAll("'", "’");
  const author = value.author.trim().toUpperCase();
  const isDrawable = author && widthOf(author, GLYPHS) >= 0 && widthOf(text, SERIF) > 0;

  return isDrawable && wrap(wordsOf(text), MAX_WIDTH).length <= QUOTE.lines
    ? { text, author }
    : undefined;
}

/** NaN when the font doesn't have every letter. */
function widthOf(text: string, glyphs: TGlyphs): number {
  let width = 0;

  for (const char of text) width += glyphs[char]?.[0] ?? Number.NaN;

  return width;
}

function wordsOf(text: string): ILine[] {
  return text.split(/\s+/).map((word) => ({ text: word, width: widthOf(word, SERIF) }));
}

function widestOf(lines: readonly ILine[]): number {
  return Math.max(...lines.map(({ width }) => width));
}

/** Mixes the authors evenly, so nobody has a whole week. */
function spread(entries: readonly IEntry[]): IEntry[] {
  const totals = new Map<string, number>();
  const seen = new Map<string, number>();

  for (const { author } of entries) totals.set(author, (totals.get(author) ?? 0) + 1);

  return entries
    .map((entry) => {
      const nth = seen.get(entry.author) ?? 0;

      seen.set(entry.author, nth + 1);

      return { entry, position: (nth + 0.5) / (totals.get(entry.author) ?? 1) };
    })
    .toSorted((a, b) => a.position - b.position)
    .map(({ entry }) => entry);
}

/** Uses as few lines as possible, and then makes them as even as possible. */
function balance(words: readonly ILine[]): ILine[] {
  const narrowest = widestOf(words);
  let best = wrap(words, MAX_WIDTH);

  for (let width = MAX_WIDTH; width >= narrowest; width -= UNITS / 4) {
    const lines = wrap(words, width);

    if (lines.length > best.length) break;

    best = lines;
  }

  return best;
}

function wrap(words: readonly ILine[], max: number): ILine[] {
  const lines: ILine[] = [];

  for (const { text, width } of words) {
    const last = lines.at(-1);

    if (last && last.width + SPACE + width <= max) {
      last.text += ` ${text}`;
      last.width += SPACE + width;
    } else {
      lines.push({ text, width });
    }
  }

  return lines;
}
