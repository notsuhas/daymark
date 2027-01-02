import type { TDay } from "../calendar/dates";
import { GLYPHS } from "./glyphs.gen";
import { UNITS, type TGlyphs } from "./outline";
import { SERIF } from "./serif.gen";

/** The space for a quote. The sizes are shares of the width of the wallpaper. */
export const QUOTE = { lines: 4, size: 0.032, width: 0.62 } as const;
/** Every phone fits the same words on a line, because the letters grow with the wallpaper. */
const MAX_WIDTH = (QUOTE.width / QUOTE.size) * UNITS;
const SPACE = SERIF[" "]?.[0] ?? 0;

export interface IQuote {
  lines: readonly string[];
  author: string;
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
export const MAX_OWN_TEXT = 120;
const MAX_AUTHOR = 40;

/**
 * The quote for a day, from a list that someone else keeps. Entries that are too long, or have
 * letters that the fonts don't, are skipped. Checking the whole list first would take too long.
 */
export function quoteOn(list: unknown, today: TDay): IQuote | undefined {
  if (!Array.isArray(list)) return undefined;

  const entries = spread(list.filter(isEntry));
  // Days before 1970 are negative.
  const first = ((today % entries.length) + entries.length) % entries.length;
  // The stand-in for a skipped quote is half the list away, so it isn't tomorrow's quote too.
  const next = (first + Math.floor(entries.length / 2)) % entries.length;

  for (const entry of [
    ...entries.slice(first, first + 1),
    ...entries.slice(next),
    ...entries.slice(0, next),
  ]) {
    const quote = quoteOf(entry);

    if (quote) return quote;
  }

  return undefined;
}

/** What people write themselves. It has no author, and is undefined when it can't be drawn. */
export function ownWords(text: string): IQuote | undefined {
  const lines = linesOf(text);

  return lines && { lines, author: "" };
}

function isEntry(value: unknown): value is IEntry {
  return (
    typeof value === "object" &&
    value !== null &&
    "text" in value &&
    "author" in value &&
    typeof value.text === "string" &&
    typeof value.author === "string"
  );
}

function quoteOf(entry: IEntry): IQuote | undefined {
  if (entry.text.length > MAX_TEXT || entry.author.length > MAX_AUTHOR) return undefined;

  const author = entry.author.trim().toUpperCase();
  const lines = author && widthOf(author, GLYPHS) >= 0 ? linesOf(entry.text) : undefined;

  return lines && { lines, author };
}

/** Splits text into even lines, unless it's too long or has letters that the font doesn't. */
function linesOf(raw: string): string[] | undefined {
  const text = raw
    .trim()
    .replaceAll(/(^|\s)"/g, "$1“")
    .replaceAll('"', "”")
    .replaceAll("'", "’");

  if (!(widthOf(text, SERIF) > 0)) return undefined;

  const lines = balance(wordsOf(text));

  return lines.length > QUOTE.lines ? undefined : lines.map((line) => line.text);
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
