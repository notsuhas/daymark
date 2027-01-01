import type { CAPTIONS } from "./words";

/** Seconds into the film at which something is tapped. The screens follow from these. */
export const TAP = {
  copy: 5.2,
  shortcuts: 8.6,
  plus: 11.2,
  edit: 14,
  automation: 16.9,
  timeOfDay: 19,
  time: 21.8,
  timeDone: 25.4,
  details: 27.3,
  detailsDone: 31.2,
  searchDownload: 32.8,
  download: 36,
  url: 38.2,
  paste: 39.6,
  searchSet: 42.4,
  set: 45.6,
  wallpaper: 47.8,
  replaced: 49.8,
  wallpaperDone: 51.2,
  screens: 53.4,
  home: 55,
  screensDone: 56.4,
  options: 58.8,
  preview: 60.4,
  crop: 61.8,
  run: 65,
} as const;

export type TTap = keyof typeof TAP;

export const END = 66.2;
export const LENGTH = 70;

/** When each caption takes over from the one before. */
export const CAPTION_STARTS: readonly (readonly [at: number, caption: keyof typeof CAPTIONS])[] = [
  [0, "intro"],
  [2.6, "copy"],
  [6.6, "open"],
  [9.4, "plus"],
  [12, "edit"],
  [14.8, "daily"],
  [20, "time"],
  [25.9, "repeat"],
  [31.6, "download"],
  [36.6, "paste"],
  [40.8, "set"],
  [46.2, "choose"],
  [51.9, "lock"],
  [56.9, "options"],
  [63, "run"],
  [END, "end"],
];

/** Parts of the screen to look at without tapping them. */
export const MARKS = [
  { on: "repeat", from: 28.2, to: 29.5 },
  { on: "enabled", from: 29.6, to: 30.9 },
] as const;

/** How far along something is at a moment, from 0 to 1, slowing down towards the end. */
export function ease(time: number, start: number, seconds = 0.35): number {
  const done = Math.min(1, Math.max(0, (time - start) / seconds));

  return 1 - (1 - done) ** 3;
}

/** Rises at the start, falls at the end, and is 1 in between. */
export function between(time: number, start: number, end: number, seconds = 0.35): number {
  return ease(time, start, seconds) - ease(time, end, seconds);
}

/** The part of a text that has been typed so far. */
export function typed(text: string, time: number, start: number): string {
  return text.slice(0, Math.max(0, Math.floor((time - start) * 12)));
}
