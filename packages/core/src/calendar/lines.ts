import type { TDay } from "./dates";

/** Written for Daymark. A different one appears each day, in the same order for everyone. */
const LINES = [
  "One small thing, finished, is plenty.",
  "Call the person you keep meaning to call.",
  "Today is somebody's favorite day.",
  "Start before you feel ready.",
  "Leave one hour with nothing in it.",
  "The slow way home still gets you home.",
  "Ask a better question than yesterday.",
  "You can change your mind before lunch.",
  "Make the bed, then make the plan.",
  "Say the kind thing out loud.",
  "Ten minutes counts.",
  "Look up. The weather went to some trouble.",
  "Put it on the calendar or let it go.",
  "Do the hard part while the coffee is hot.",
  "Nobody remembers the inbox.",
  "Keep a promise you made to yourself.",
  "Walk somewhere you usually drive.",
  "Finish the book or give it away.",
  "Rest is part of the work.",
  "Write it down before it leaves.",
  "Choose the thing you'd miss.",
  "Be early for something good.",
  "Try the door before you knock it down.",
  "Notice one thing you'd tell a friend.",
  "Half done is further than not begun.",
  "Eat something that grew nearby.",
  "Let the easy win be easy.",
  "Teach someone a thing you know.",
  "Take the photo, then put the phone away.",
  "Repair something small.",
  "Today only asks for today.",
] as const;

export function lineFor(day: TDay): string {
  return LINES[((day % LINES.length) + LINES.length) % LINES.length] ?? LINES[0];
}
