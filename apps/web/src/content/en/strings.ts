import type { TCalendar } from "../types";

export const SITE = {
  name: "Daymark",
  footer: "Free and open source, with no account and no ads.",
  code: "Source code",
} as const;

export const HERO = {
  title: "Your life in weeks, on your lock screen.",
  lead: "A wallpaper that marks off the weeks of your life, the days of the year or the days until a goal. It keeps itself up to date.",
  action: "Make your wallpaper",
  note: "Free for iPhone and Android",
  phone: "A phone with a year calendar on its lock screen",
} as const;

export const CALENDARS: Record<TCalendar, { name: string; detail: string; title: string }> = {
  life: {
    name: "Life calendar",
    detail: "One mark for each week, up to age 90",
    title: "Life calendar wallpaper | Daymark",
  },
  year: {
    name: "Year calendar",
    detail: "One mark for each day of the year",
    title: "Year calendar wallpaper | Daymark",
  },
  goal: {
    name: "Goal calendar",
    detail: "One mark for each day until a date",
    title: "Goal calendar wallpaper | Daymark",
  },
};

export const SHOWCASE = {
  title: "Calendars",
  goal: "Run the Lisbon half",
  open: "Set up",
} as const;

export const HOW = {
  title: "How it works",
  steps: [
    {
      title: "Design it",
      detail:
        "Choose a calendar, your phone and your colors. One of your photos can be the background.",
    },
    {
      title: "Connect your phone",
      detail:
        "Add a small automation in Shortcuts on iPhone, or install the Daymark app on Android. You do this once.",
    },
    {
      title: "Leave it running",
      detail: "Each day your phone downloads a new wallpaper, with the marks moved along.",
    },
  ],
} as const;

export const PANEL = {
  phoneTitle: "What phone do you use?",
  phoneLead: "The setup steps depend on it.",
  platforms: { iphone: "iPhone", android: "Android" },
  apps: { iphone: "With Shortcuts", android: "With the Daymark app" },
  title: "Set up your wallpaper",
  lead: (app: string) => `Design it here, then connect it once in ${app}.`,
  design: "Design your wallpaper",
  changePhone: "Change phone",
  missing: "The setup didn't load. Check your connection.",
  reload: "Reload the page",
  done: "Done",
} as const;

export const FORM = {
  born: "Your birthday",
  years: "Count to age",
  group: "Layout",
  groups: { whole: "All days", months: "Months", quarters: "Quarters" },
  goal: "Goal",
  goalHint: "Run the Lisbon half",
  from: "Start date",
  to: "Deadline",
  phone: "Phone model",
  phoneSearch: "Search phones",
  phoneEmpty: "No phone by that name. Choose another screen size below.",
  customGroup: "Another screen size",
  custom: { iphone: "Other iPhone", android: "Other Android phone" },
  width: "Width in pixels",
  height: "Height in pixels",
} as const;

export const ZONE = {
  label: "Time zone",
  follow: "Wherever my phone is",
  hint: "The day changes at midnight here, even when you travel.",
  followHint: "Based on your internet connection, so a VPN can shift the day.",
} as const;

export const LOOK = {
  theme: "Colors",
  themes: {
    harbor: "Harbor",
    kelp: "Kelp",
    plum: "Plum",
    brick: "Brick",
    chart: "Sea chart",
    carbon: "Carbon",
  },
  own: "Custom",
  fromPhoto: "From photo",
  mark: "Marks",
  marks: { dot: "Dot", square: "Square", stroke: "Line", diamond: "Diamond" },
  now: "Today",
  nows: { filled: "Filled", outline: "Outlined" },
  colors: { ground: "Background", lived: "Past", today: "Today", ahead: "Ahead", ink: "Text" },
  label: "Progress text",
  labelHint: "A small count under the marks.",
  quote: "Daily quote",
  quoteHint: "A short quote under the marks, different every day.",
  quoteHidden: "There's no room for it with this clock and these widgets.",
} as const;

export const LOCK = {
  clock: "Clock size",
  clocks: { small: "Small", regular: "Standard", tall: "Tall" },
  stretch: "Clock height",
  widgets: "Widgets",
  places: { none: "None", top: "Under clock", bottom: "At bottom" },
  hint: "Match your lock screen, and the marks move out of the way.",
  smallHint: "The small clock needs iOS 27.",
  androidHint: "Android lock screens vary, so drag the marks to fit around your clock.",
} as const;

export const PHOTO = {
  title: "Background",
  plain: "Plain",
  add: "Add photo",
  change: "Change photo",
  zoom: "Zoom",
  dim: "Darken",
  blur: "Blur",
  unreadable: "This file can't be opened as a photo. Try a JPEG or PNG.",
} as const;

export const PREVIEW = {
  title: "Preview",
  label: "Preview of today's wallpaper",
  moveLabel: "What dragging moves",
  moveMarks: "Move marks",
  movePhoto: "Move photo",
  hintMarks: "Drag the marks to move them, or a corner to resize.",
  hintPhoto: "Drag the photo to move it.",
  grid: "Position of the marks. Use the arrow keys to move them, and plus or minus to resize.",
  photo: "Photo position. Use the arrow keys to move it.",
  corner: "Resize the marks",
  reset: "Reset",
} as const;

export const LINK = {
  incomplete: "Finish the design above to get your link.",
  privacy: "Your link contains your details, so keep it private.",
  photo:
    "Creating the link uploads the finished wallpaper. Your original photo stays on this device.",
  field: "Your link",
  copy: "Copy",
  copied: "Copied",
  open: "See today's wallpaper",
  openInApp: "Open in the app",
  create: "Create link",
  creating: "Creating link",
  remove: "Delete this wallpaper",
  removed: "Wallpaper deleted. Its link no longer works.",
  stale: "You've changed the design since making this link. Create a new one to use it.",
  failed: "The upload didn't go through. Check your connection and try again.",
  busy: "Too many uploads. Wait a minute and try again.",
  large: "This photo is too detailed. Blur it a little.",
  blocked: "The link couldn't be copied. Select it and copy it by hand.",
} as const;

export const SETUP = {
  title: "Setup guide",
  names: {
    shortcuts: "Set it up on iPhone",
    app: "Set it up on Android",
    macrodroid: "Set it up on Android with MacroDroid",
  },
  method: "Update it with",
  methods: { app: "Daymark app", macrodroid: "MacroDroid" },
  download: "Download for Android",
  source: "See its code",
  trouble: "If something goes wrong",
} as const;

export const QUESTIONS_TITLE = "Questions";
