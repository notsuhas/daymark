import { GLYPHS } from "../text/glyphs.gen";
import { parseDay, type TDay } from "./dates";

export const MAX_CHAPTERS = 7;
export const MAX_CHAPTER_NAME = 20;
const NEXT = ";";
const PART = "~";

/** A part of a life, such as school, up to the start of the next one. */
interface IChapter {
  name: string;
  from: TDay;
  color: string;
}

/** Reads `College~2014-08-01~4c8dff;First job~2018-07-01~3ddc97`, or undefined when it's wrong. */
export function parseChapters(text: string): IChapter[] | undefined {
  if (!text) return [];

  const chapters = text.split(NEXT).map((entry): IChapter | undefined => {
    const [name = "", date = "", color = "", ...rest] = entry.split(PART);
    const from = parseDay(date);
    const isNamed =
      name.trim() !== "" &&
      name.length <= MAX_CHAPTER_NAME &&
      Array.from(name).every((char) => char in GLYPHS);

    return isNamed && from !== undefined && /^[0-9a-f]{6}$/.test(color) && rest.length === 0
      ? { name, from, color }
      : undefined;
  });
  const valid = chapters.filter((chapter) => chapter !== undefined);

  return valid.length === chapters.length && valid.length <= MAX_CHAPTERS
    ? valid.sort((a, b) => a.from - b.from)
    : undefined;
}

/** Leaves out the characters that separate chapters. */
export function chapterName(text: string): string {
  return text.replaceAll(NEXT, "").replaceAll(PART, "");
}

export function writeChapters(
  chapters: readonly { name: string; from: string; color: string }[],
): string {
  return chapters
    .map(({ name, from, color }) => [chapterName(name), from, color].join(PART))
    .join(NEXT);
}
