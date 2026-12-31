import type { TDesign } from "@daymark/core";

export type TCalendar = TDesign["cal"];

export const SITE = {
  name: "Daymark",
  nav: { make: "Make yours", setup: "Setup", questions: "Questions" },
  footer: "Daymark is free and has no accounts. Type set in Overpass.",
} as const;

export const HERO = {
  title: "A long life is about 4,680 weeks.",
  lead: "Daymark puts them on your lock screen and fills one in as each week goes by. It can count a year or a goal, too.",
  bornLabel: "When were you born?",
  action: "Make your wallpaper",
  place: (week: string, total: string) => `This is week ${week} of ${total}.`,
  empty: "Add your birthday to find this week.",
  phone: "A phone showing a life calendar wallpaper",
  field: "Every week of a 90-year life, one mark each",
} as const;

export const CALENDARS: Record<TCalendar, { name: string; detail: string; title: string }> = {
  life: {
    name: "Life",
    detail: "A mark for each week",
    title: "Life calendar wallpaper for your lock screen | Daymark",
  },
  year: {
    name: "Year",
    detail: "A mark for each day",
    title: "Year calendar wallpaper for your lock screen | Daymark",
  },
  goal: {
    name: "Goal",
    detail: "A mark for each day until it's here",
    title: "Goal countdown wallpaper for your lock screen | Daymark",
  },
};

export const SHOWCASE = {
  title: "Three ways to count",
  goal: "Run the Lisbon half",
  pick: { life: "Set up a life", year: "Set up a year", goal: "Set up a goal" },
} as const;

export const FORM = {
  title: "Make your wallpaper",
  calendar: "What should it count?",
  born: "Birthday",
  years: "Count to age",
  group: "Arrange days",
  groups: { whole: "All together", months: "By month", quarters: "By quarter" },
  goal: "Goal",
  goalHint: "Run the Lisbon half",
  from: "Start date",
  to: "Deadline",
  phone: "Phone",
  phoneSearch: "Search by brand or model",
  phoneEmpty: "No phone by that name. Pick Another screen size at the end of the list.",
  custom: "Another screen size",
  width: "Width in pixels",
  height: "Height in pixels",
} as const;

export const ZONE = {
  label: "Time zone",
  follow: "Wherever my phone is",
  hint: "A new mark appears at midnight here, even when you travel.",
  followHint: "Uses the location of your internet connection, so a VPN can shift the day.",
} as const;

export const LOOK = {
  title: "Choose the look",
  theme: "Colors",
  own: "Your own",
  fromPhoto: "From photo",
  mark: "Mark",
  marks: { stroke: "Stroke", square: "Square", diamond: "Diamond", dot: "Dot" },
  now: "Current mark",
  nows: { filled: "Filled", outline: "Outline" },
  colors: { ground: "Background", lived: "Past", today: "Now", ahead: "Ahead", ink: "Text" },
  opacity: (name: string) => `${name} opacity`,
  label: "Show the count",
  line: "Add a daily line",
  lineHint: "A short thought under the grid, new each day.",
} as const;

export const PHOTO = {
  title: "Photo background",
  add: "Add a photo",
  change: "Change photo",
  remove: "Remove photo",
  zoom: "Zoom",
  dim: "Darken",
  blur: "Blur",
  unreadable: "This file can't be opened as a photo. Try a JPEG or PNG.",
} as const;

export const PREVIEW = {
  label: "Preview of today's wallpaper",
  moveMarks: "Move marks",
  movePhoto: "Move photo",
  hintMarks: "Drag the grid to move it, or a corner to resize it.",
  hintPhoto: "Drag to move the photo.",
  grid: "Grid position. Use the arrow keys to move it, and plus or minus to resize it.",
  photo: "Photo position. Use the arrow keys to move it.",
  corner: "Resize the grid",
  reset: "Reset position",
} as const;

export const LINK = {
  title: "Put it on your phone",
  incomplete: "Your link appears here when the design is complete.",
  ready:
    "This link always shows today's wallpaper. Anyone who has it can see your design, so keep it to yourself.",
  readyPhoto:
    "Creating the link uploads the finished wallpaper so your phone can fetch it. Your original photo stays here.",
  field: "Your link",
  copy: "Copy link",
  copied: "Copied",
  open: "Open today's wallpaper",
  create: "Create link",
  creating: "Creating link",
  remove: "Delete this wallpaper",
  removed: "Wallpaper deleted. Its link no longer works.",
  stale: "The design has changed since this link was made. Create a new link to use it.",
  failed: "The upload didn't go through. Check your connection and try again.",
  blocked: "The link couldn't be copied. Select it and copy it by hand.",
} as const;

export const SETUP = {
  title: "Set it up once",
  lead: (app: string) => `A daily automation in ${app} does the rest.`,
  platforms: { iphone: "iPhone", android: "Android" },
  trouble: "If something goes wrong",
} as const;

export const QUESTIONS_TITLE = "Questions";
