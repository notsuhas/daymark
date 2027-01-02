/** The wallpaper behind a login. */
export const ACCOUNT = {
  title: "Your wallpaper",
  page: "Your wallpaper | Daymark",
  lead: "Change anything here, and your phone shows it after its next update.",
  logInLead:
    "Log in with the passkey you saved your wallpaper with. That's Face ID, your fingerprint or the screen lock of this device.",
  logIn: "Log in",
  logOut: "Log out",
  start: "Make a wallpaper",
  loading: "Opening your wallpaper",
  designs: "Designs",
  designsHint: "With more than one, they take turns. A new one shows every midnight.",
  today: "On your phone today",
  edit: "Edit",
  editLabel: (name: string) => `Edit ${name}`,
  remove: "Remove",
  removeLabel: (name: string) => `Remove ${name}`,
  add: "Add a design",
  calendars: { life: "Life", year: "Year", goal: "Goal" },
  delete: "Delete everything",
  deleteHint:
    "Deletes the wallpaper, your notes and the login. The link on your phone stops working.",
  deleteNow: "Yes, delete it all",
  keep: "Keep it",
  name: "Daymark wallpaper",
} as const;

export const KEEP = {
  title: "Want to change it later?",
  lead: "Save it with a passkey. Your link then stays the same, and you can change the design from any device. There's no email or password.",
  needed: "Your notes need a place to be kept, so save this wallpaper with a passkey.",
  create: "Save with a passkey",
  logIn: "I have one already",
  add: "Add to your wallpaper",
  save: "Save changes",
  open: "See your wallpaper",
  unsaved: "You have changes that aren't on your phone yet.",
  saved: "Saved. Your phone shows it after its next update.",
  full: "Your wallpaper has 7 designs already. Remove one to add another.",
  cancelled: "The passkey wasn't used, so nothing changed.",
  unsupported: "This browser can't use passkeys. Update it, or open this page in another one.",
  unknown: "This passkey doesn't open a wallpaper here.",
  gone: "This wallpaper was deleted.",
  busy: "Too many tries. Wait a minute and try again.",
  failed: "That didn't go through. Check your connection and try again.",
} as const;

export const NOTES = {
  title: "Your days",
  lead: "Pick a day and note how it went.",
  none: "Color a design's days by wins or distance, and you can note your days here.",
  win: "Win",
  loss: "Loss",
  empty: "nothing noted",
  distance: (unit: string) => `Distance in ${unit}`,
  distanceHint: "Running, walking, cycling or whatever you count.",
  distanceWrong: "Enter a number from 0 to 1,000.",
  save: "Save",
} as const;

export const PHONE_CODE = {
  title: "Continue on your phone",
  lead: "Scan this with your phone's camera to open this design there.",
  private: "Scan this with your phone's camera to log in there. Don't show it to anyone.",
  label: "QR code",
} as const;
