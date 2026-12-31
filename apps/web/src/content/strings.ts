import type { TDesign } from "@daymark/core";

export type TCalendar = TDesign["cal"];

export const SITE = {
  name: "Daymark",
  nav: { make: "Make yours", setup: "Setup", questions: "Questions" },
  footer: "Free. No account needed.",
} as const;

export const HERO = {
  title: "A lock screen that counts your weeks.",
  lead: "Each mark is one week of your life, and the wallpaper updates by itself. You can also count the days in a year, or the days until a goal.",
  bornLabel: "Your birthday",
  action: "Make your wallpaper",
  place: (week: string, total: string) => `You're in week ${week} of ${total}.`,
  empty: "Enter your birthday to see which week you're in.",
  phone: "A phone showing a life calendar wallpaper",
  field: "Every week of a 90-year life, one mark each",
} as const;

export const CALENDARS: Record<TCalendar, { name: string; detail: string; title: string }> = {
  life: {
    name: "Life",
    detail: "One mark per week, from birth to 90",
    title: "Life calendar wallpaper for your lock screen | Daymark",
  },
  year: {
    name: "Year",
    detail: "One mark per day, January to December",
    title: "Year calendar wallpaper for your lock screen | Daymark",
  },
  goal: {
    name: "Goal",
    detail: "One mark per day until your deadline",
    title: "Goal countdown wallpaper for your lock screen | Daymark",
  },
};

export const SHOWCASE = {
  title: "Pick a calendar",
  goal: "Run the Lisbon half",
  pick: {
    life: "Make a life calendar",
    year: "Make a year calendar",
    goal: "Make a goal calendar",
  },
} as const;

export const FORM = {
  title: "Make your wallpaper",
  calendar: "Calendar",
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
  title: "Colors and style",
  theme: "Colors",
  own: "Custom colors",
  fromPhoto: "From photo",
  mark: "Mark",
  marks: { stroke: "Stroke", square: "Square", diamond: "Diamond", dot: "Dot" },
  now: "Current mark",
  nows: { filled: "Filled", outline: "Outline" },
  colors: { ground: "Background", lived: "Past", today: "Now", ahead: "Ahead", ink: "Text" },
  opacity: (name: string) => `${name} opacity`,
  label: "Show the count",
  line: "Daily reminder",
  lineHint: "A short line under the grid. It changes every day.",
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
  incomplete: "Fill in the details above to get your link.",
  ready:
    "This link always opens today's wallpaper. Your details are part of it, so don't post it publicly.",
  readyPhoto:
    "This uploads the finished wallpaper so your phone can download it. Your original photo isn't uploaded.",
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
  title: "Setup",
  lead: (app: string) => `You do this once, in the ${app} app.`,
  platforms: { iphone: "iPhone", android: "Android" },
  trouble: "If something goes wrong",
} as const;

export const QUESTIONS_TITLE = "Questions";
