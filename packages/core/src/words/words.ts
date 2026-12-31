import { EN } from "./en";

/** Everything the wallpaper itself can say, and why a link can't be used. */
export interface IWords {
  weeks: (count: number) => string;
  weekOf: (week: number, total: number) => string;
  daysLeft: (days: number, year: number) => string;
  lastDay: (year: number) => string;
  startsIn: (days: number) => string;
  daysToGo: (days: number) => string;
  goalToday: string;
  goalReached: string;
  /** A different one appears each day, in the same order for everyone. */
  lines: readonly [string, ...string[]];
  problems: {
    link: string;
    color: string;
    date: string;
    noTitle: string;
    longTitle: (max: number) => string;
    titleLetters: string;
    zone: string;
    size: string;
    portrait: string;
    order: string;
    longGoal: (max: number) => string;
  };
}

export const LANGUAGES = ["en"] as const;
export type TLanguage = (typeof LANGUAGES)[number];

export const WORDS: Record<TLanguage, IWords> = { en: EN };
