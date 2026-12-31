export const DATE = {
  open: (label: string) => `${label}, open calendar`,
  parts: { day: "dd", month: "mm", year: "yyyy" },
  year: "Year",
  month: "Month",
  changeYear: (year: string) => `${year}, change year`,
  changeMonth: (month: string) => `${month}, change month`,
  previous: "Previous month",
  next: "Next month",
  shortYear: "Enter all four digits of the year.",
  tooEarly: (day: string) => `Choose ${day} or later.`,
  futureBirthday: "Choose today or earlier.",
  tooLate: (day: string) => `Choose ${day} or earlier.`,
} as const;

export const COLOR = {
  shade: "Shade",
  hue: "Hue",
  opacity: "Opacity",
  hex: "Hex code",
  pick: "Pick a color from the screen",
} as const;

export const SEARCH = {
  zone: "Search by city or offset",
  zoneEmpty: "No time zone by that name. Try a large city nearby.",
  otherZones: "Other",
} as const;
