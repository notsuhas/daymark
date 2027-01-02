/** The texts of the front page that explain what a wallpaper can show. */
export const WEEKS = {
  title: "A 90-year life is 4,680 weeks.",
  field: "4,680 dots, one for each week of a 90-year life",
  age: "Age",
  week: "week",
  of: "of 4,680",
  /** What the dots say while a life fills in. */
  parts: [
    "The first 5 years are 260 of them.",
    "School, from 5 to 18, is 676.",
    "Work, from 18 to 65, is 2,444.",
    "That leaves 1,300 after 65.",
  ],
} as const;

/** From the 1889 translation by Aubrey Stewart, which is in the public domain. */
export const WISDOM = {
  text: "We do not receive a short life, but we make it a short one, and we are not poor in days, but wasteful of them.",
  author: "Seneca",
  work: "On the Shortness of Life",
} as const;

export const FEATURES = {
  title: "Let your days say more.",
  lead: "All of it is optional, and a year calendar can also show just this quarter, month or week.",
  wins: {
    title: "Wins and losses",
    body: "Note each day as a win or a loss, and its dot turns green or red. A goal counts the days you kept it up.",
    goal: "No sugar",
  },
  distance: {
    title: "Distance",
    body: "The further you ran, rode or walked, the brighter the dot. The total adds up under the calendar.",
    goal: "Run to Porto",
  },
  nights: {
    title: "A new picture every midnight",
    body: "The space around the calendar fills with a faint picture made of dots. It's the moon in its real phase, stars, waves or hills, and never the same one twice in a row.",
    label: (day: number) =>
      day === 0 ? "Tonight's picture" : `The picture ${day} nights from now`,
  },
  chapters: {
    title: "Chapters of your life",
    body: "Give school, a job or a city its own color.",
    names: ["Home", "School", "Lisbon", "Studio"],
  },
  dates: {
    title: "Dates to remember",
    body: "Birthdays come back every year. You're told two weeks ahead.",
    names: ["Anna", "Mum", "Us"],
  },
  words: {
    title: "A quote a day, or your own words",
    body: "Under the dots, in a typeface made for reading.",
    sample: "While we are postponing, life speeds by.",
    author: "Seneca",
  },
  link: {
    title: "Change it from any device",
    body: "Save your wallpaper with a passkey, and its link stays the same for good. Change the design, add more designs that take turns or note a day, and your phone follows at its next update.",
    action: "Your wallpaper",
  },
  free: {
    title: "Everything here is free",
    body: "There's no paid plan, no trial and no ads. You don't need an account either. The code is public, so you can check that or run your own copy.",
  },
} as const;
