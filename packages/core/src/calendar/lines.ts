import type { TDay } from "./dates";

/** Written for Daymark. A different one appears each day, in the same order for everyone. */
const LINES = [
  "Call your parents.",
  "Go outside for ten minutes.",
  "Drink some water.",
  "Reply to that message.",
  "Go to bed on time tonight.",
  "Do the hardest task first.",
  "Take the stairs.",
  "Clean your desk.",
  "Book the appointment.",
  "Text an old friend.",
  "Read ten pages.",
  "Cook something at home.",
  "Cancel one thing you don't use.",
  "Stretch for five minutes.",
  "Leave the phone in another room.",
  "Back up your photos.",
  "Walk after lunch.",
  "Say thanks to someone at work.",
  "Plan the weekend.",
  "Finish one thing before starting another.",
  "Spend nothing today.",
  "Put your clothes away.",
  "Ask for help with it.",
  "Eat some fruit.",
  "Make a list of three things.",
  "Fix the thing that's been broken.",
  "Take a proper lunch break.",
  "Learn one new word.",
  "Unsubscribe from five emails.",
  "Check on a neighbor.",
  "Write down what went well today.",
] as const;

export function lineFor(day: TDay): string {
  return LINES[((day % LINES.length) + LINES.length) % LINES.length] ?? LINES[0];
}
