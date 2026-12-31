/** The clock's digits before any stretching, in points on a 402 x 874 point screen. */
export const REGULAR_HEIGHT = 89;
/** Round digits reach past the flat ones by this share. */
export const OVERSHOOT = 0.018;
/** How tall a digit is next to its font size, in the iOS system font and most others. */
const DIGIT_HEIGHT = 0.705;

export function dateOf(now: Date): string {
  return now
    .toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })
    .replaceAll(/[,،]/g, "");
}

/** The time without AM or PM, which iOS leaves out. */
export function timeOf(now: Date): string {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" })
    .formatToParts(now)
    .filter(({ type }) => type !== "dayPeriod")
    .map(({ value }) => value)
    .join("")
    .trim();
}

/** The font size of the clock. Digits of other scripts often reach higher than 0 to 9 do. */
export function digitSize(time: string): number {
  const share = /[0-9]/.test(time) ? 1 : 0.86;

  return (REGULAR_HEIGHT * (1 - OVERSHOOT * 2) * share) / DIGIT_HEIGHT;
}
