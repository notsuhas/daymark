import type { IWords } from "./words";

const number = (count: number) => count.toLocaleString("en-US");
const plural = (count: number, unit: string) => `${number(count)} ${unit}${count === 1 ? "" : "s"}`;

export const EN: IWords = {
  weeks: (count) => plural(count, "week"),
  weekOf: (week, total) => `Week ${number(week)} of ${number(total)}`,
  daysLeft: (days, year) => `${plural(days, "day")} left in ${year}`,
  lastDay: (year) => `Last day of ${year}`,
  startsIn: (days) => `Starts in ${plural(days, "day")}`,
  daysToGo: (days) => `${plural(days, "day")} to go`,
  goalToday: "Today is the day",
  goalReached: "You made it",
  problems: {
    link: "This link has a missing or unknown value",
    color: "Colors are hex digits, like ffc53d",
    date: "Dates look like 1996-03-14",
    noTitle: "Give the goal a name",
    longTitle: (max) => `Goal names can be up to ${max} characters`,
    titleLetters: "Goal names can use Latin letters, numbers and punctuation",
    zone: "Unknown time zone",
    size: "Enter a width from 320 to 2200 pixels and a height from 568 to 3600",
    portrait: "Wallpapers are taller than they are wide",
    order: "The deadline has to be after the start date",
    longGoal: (max) => `Goals can be up to ${max} days long`,
  },
};
