import type { TSpan } from "../calendar/dates";
import { EN } from "./en";

/** Everything the wallpaper itself can say, and why a link can't be used. */
export interface IWords {
  weeks: (count: number) => string;
  daysLeft: (days: number) => string;
  percent: (share: number) => string;
  percentOfLife: (share: number, years: number) => string;
  lastDay: (span: TSpan, year: number) => string;
  /** A date that stands out, and how many days it's away. */
  dateIn: (name: string, days: number) => string;
  startsIn: (days: number) => string;
  wins: (count: number) => string;
  losses: (count: number) => string;
  /** How many days of a promise were kept. */
  kept: (days: number, of: number) => string;
  distance: (length: number, unit: "km" | "mi") => string;
  yesterday: (distance: string) => string;
  goalToday: string;
  goalReached: string;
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
    note: (max: number) => string;
    milestones: (max: number) => string;
  };
}

export const LANGUAGES = ["en"] as const;
export type TLanguage = (typeof LANGUAGES)[number];

export const WORDS: Record<TLanguage, IWords> = { en: EN };
