import type { TCalendar } from "../types";

export const SITE = {
  name: "Daymark",
  footer: "Free and open source, with no account and no ads.",
  code: "Source code",
  /** A link is written as [words](https://address). */
  credit:
    "Inspired by [The Life Calendar](https://thelifecalendar.com) and Tim Urban's [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html).",
} as const;

export const HERO = {
  title: "Your life in weeks, on your lock screen.",
  lead: "A wallpaper that marks off the weeks of your life, the days of the year or the days until a goal. It keeps itself up to date.",
  action: "Make your wallpaper",
  edit: "Edit yours",
  note: "Free for iPhone and Android",
  phone: "A phone with a year calendar on its lock screen",
} as const;

export const CALENDARS: Record<TCalendar, { name: string; detail: string; title: string }> = {
  life: {
    name: "Life calendar",
    detail: "One dot for each week, up to age 90",
    title: "Life calendar wallpaper | Daymark",
  },
  year: {
    name: "Year calendar",
    detail: "One dot for each day of the year",
    title: "Year calendar wallpaper | Daymark",
  },
  goal: {
    name: "Goal calendar",
    detail: "One dot for each day until a date",
    title: "Goal calendar wallpaper | Daymark",
  },
};

export const SHOWCASE = {
  title: "Calendars",
  goal: "Run the Lisbon half",
  open: "Set up",
} as const;

export const EDIT = {
  title: "Already have a wallpaper?",
  lead: "Paste its link to change the design. Then replace the old link on your phone with the new one.",
  field: "Link of your wallpaper",
  placeholder: "Paste your link",
  action: "Edit",
  unknown:
    "This isn't a Daymark link. Copy the whole link from Shortcuts, MacroDroid or the Daymark app.",
  photo:
    "Wallpapers with a photo can't be edited, because your original photo never left your device. Make a new one and add the photo again.",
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
      detail: "Each day your phone downloads a new wallpaper, with the dots moved along.",
    },
  ],
} as const;

export const PANEL = {
  phoneTitle: "What phone do you use?",
  phoneLead: "The setup steps depend on it.",
  platforms: { iphone: "iPhone", android: "Android" },
  apps: { iphone: "With Shortcuts", android: "With the Daymark app" },
  continueWith: (phone: string) => `Continue with ${phone}`,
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
  phoneFound: "Picked by your screen size. Models with the same size get the same wallpaper.",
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
    classic: "Classic",
    mono: "Mono",
    mint: "Mint",
    ocean: "Ocean",
  },
  own: "Custom",
  fromPhoto: "From photo",
  colors: { ground: "Background", lived: "Past", today: "Today", ahead: "Ahead", ink: "Text" },
  label: "Progress text",
  labelHint: "A small count under the dots.",
  quote: "Daily quote",
  quoteHint: "A short quote under the dots, different every day.",
  quoteHidden: "There's no room for it with this clock and these widgets.",
} as const;

export const LOCK = {
  clock: "Clock size",
  clocks: { small: "Small", regular: "Standard", tall: "Tall" },
  stretch: "Clock height",
  widgets: "Widgets",
  places: { none: "None", top: "Under clock", bottom: "At bottom" },
  hint: "Match your lock screen, and the dots move out of the way.",
  smallHint: "The small clock needs iOS 27.",
  androidHint: "Android lock screens vary, so drag the dots to fit around your clock.",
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
  moveMarks: "Move dots",
  movePhoto: "Move photo",
  hintMarks: "Drag the dots to move them, or a corner to resize.",
  hintPhoto: "Drag the photo to move it.",
  grid: "Position of the dots. Use the arrow keys to move them, and plus or minus to resize.",
  photo: "Photo position. Use the arrow keys to move it.",
  corner: "Resize the dots",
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

export const FILM = {
  titles: {
    "iphone-27": "Watch the setup on iOS 27",
    "iphone-26": "Watch the setup on iOS 26",
    android: "Watch the setup on Android",
  },
  close: "Close the video",
  language: "en",
  captions: "English",
} as const;

export const QUESTIONS_TITLE = "Questions";
