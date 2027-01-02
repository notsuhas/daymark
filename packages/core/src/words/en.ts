import type { IWords } from "./words";

const number = (count: number) => count.toLocaleString("en-US");
const plural = (count: number, unit: string) => `${number(count)} ${unit}${count === 1 ? "" : "s"}`;

export const EN: IWords = {
  weeks: (count) => plural(count, "week"),
  daysLeft: (days) => `${number(days)}d left`,
  percent: (share) => `${Math.round(share * 100)}%`,
  percentOfLife: (share, years) => `${(share * 100).toFixed(1)}% to ${years}`,
  lastDay: (span, year) => `Last day of ${span === "year" ? year : `the ${span}`}`,
  dateIn: (name, days) => (days === 0 ? name : `${name} in ${number(days)}d`),
  startsIn: (days) => `Starts in ${plural(days, "day")}`,
  wins: (count) => `${number(count)} ${count === 1 ? "win" : "wins"}`,
  losses: (count) => `${number(count)} ${count === 1 ? "loss" : "losses"}`,
  kept: (days, of) => `kept ${number(days)} of ${number(of)}`,
  distance: (length, unit) =>
    `${length.toLocaleString("en-US", { maximumFractionDigits: length < 100 ? 1 : 0 })} ${unit}`,
  yesterday: (distance) => `${distance} yesterday`,
  goalToday: "Today is the day",
  goalReached: "You made it",
  problems: {
    link: "This link has a missing or unknown value",
    color: "Colors are hex digits, like f56b3f",
    date: "Dates look like 1996-03-14",
    noTitle: "Give the goal a name",
    longTitle: (max) => `Goal names can be up to ${max} characters`,
    titleLetters: "Goal names can use Latin letters, numbers and punctuation",
    zone: "Unknown time zone",
    size: "Enter a width from 320 to 2200 pixels and a height from 568 to 3600",
    portrait: "Wallpapers are taller than they are wide",
    order: "The deadline has to be after the start date",
    longGoal: (max) => `Goals can be up to ${max} days long`,
    note: (max) => `Your text can be up to ${max} characters, in Latin letters`,
    milestones: (max) => `Each of up to ${max} chapters or dates needs a name, a date and a color`,
  },
};
