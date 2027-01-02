/** The questions and choices in the form where a wallpaper is designed. */
export const FORM = {
  born: "Your birthday",
  years: "Count to age",
  span: "Show",
  spans: { year: "Year", quarter: "Quarter", month: "Month", week: "Week" },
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
} as const;

/** What the dots can say, apart from how much time has passed. */
export const MEANING = {
  title: "What the dots say",
  track: "Color each day by",
  tracks: { none: "Time", wins: "Wins", distance: "Distance" },
  hints: {
    none: "Past days all look the same.",
    wins: "Note each day as a win or a loss, and it turns green or red. With a goal, a day without a note counts as missed.",
    distance: "The further you went that day, the brighter its dot.",
  },
  sample: "The preview shows made-up days until you note your own.",
  win: "Win",
  loss: "Loss",
  unit: "Count in",
  units: { km: "Kilometers", mi: "Miles" },
  chapters: {
    title: "Chapters of your life",
    none: "None",
    hint: "School, a first job, a city. Each one gets its own color.",
    add: "Add a chapter",
    name: "Chapter",
    placeholder: "College",
    from: "From",
    remove: "Remove this chapter",
  },
  dates: {
    title: "Dates to remember",
    none: "None",
    hint: "Birthdays and other days that come back every year. They're announced two weeks ahead.",
    add: "Add a date",
    name: "Name",
    placeholder: "Anna's birthday",
    from: "Date",
    remove: "Remove this date",
  },
  color: "Color",
  remove: "Remove",
} as const;

export const WORDING = {
  title: "Words",
  label: "Progress text",
  labelHint: "A small count under the dots.",
  quote: "Under the dots",
  quotes: { "0": "Nothing", "1": "Daily quote", own: "Your words" },
  quoteHint: "A short quote, different every day.",
  note: "Your words",
  notePlaceholder: "Call Mum. Ship it. Sleep before midnight.",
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
  own: "Your photo",
  sky: "Night picture",
  skyHint: "A faint picture made of dots around the calendar. Every midnight brings another one.",
  limits: "With a photo, the dots show time only.",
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
