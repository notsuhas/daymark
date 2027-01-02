import type { TCalendar } from "../types";

export const SITE = {
  name: "Daymark",
  footer: "Free and open source, with no ads and nothing to pay for.",
  code: "Source code",
  report: "Report a problem",
  stuck: "Still stuck, or is something wrong here?",
  /** A link is written as [words](https://address). */
  credit:
    "Inspired by [The Life Calendar](https://thelifecalendar.com) and Tim Urban's [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html).",
} as const;

export const HERO = {
  title: "Your life in weeks, on your lock screen.",
  lead: "A wallpaper that marks off the weeks of your life, the days of the year or the days until a goal. It changes by itself every midnight.",
  action: "Make your wallpaper",
  edit: "Edit yours",
  note: "Free for iPhone and Android",
  phone: "A phone with a life calendar on its lock screen",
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
  unknown: "This isn't a Daymark link. Copy the whole link from Shortcuts or the Daymark app.",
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
        "Add a ready-made shortcut on iPhone, or install the Daymark app on Android. You do this once.",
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
  phone: "Phone and lock screen",
  link: "Get your link",
  changePhone: "Change phone",
  missing: "The setup didn't load. Check your connection.",
  reload: "Reload the page",
  done: "Done",
} as const;

export const LINK = {
  incomplete: "Finish the design above to get your link.",
  privacy: "Your link contains your details, so keep it private.",
  secret: "Anyone with this link can see and change your wallpaper, so keep it private.",
  photo:
    "Creating the link uploads the finished wallpaper. Your original photo stays on this device. Anyone with the link can see the wallpaper and delete it.",
  field: "Your link",
  copy: "Copy",
  copied: "Copied",
  open: "See today's wallpaper",
  openInApp: "Open in the app",
  makeFirst: "Make your link above first.",
  uploads: "Photo wallpapers you made in this browser",
  uploadsHint: "They stay online until you delete them.",
  removeOne: (place: number) => `Delete photo wallpaper ${place}`,
  wallpaper: (place: number) => `Photo wallpaper ${place}`,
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
    iphone: "Set it up on iPhone",
    android: "Set it up on Android",
  },
  download: "Download for Android",
  byHand: "Make the shortcut yourself",
  getShortcut: "Get the shortcut",
  source: "See its code",
  trouble: "If something goes wrong",
} as const;

/** The shortcut for each thing the dots can show. The names are those of the files. */
export const SHORTCUTS = {
  none: { file: "Daymark", about: undefined },
  wins: {
    file: "Daymark Log",
    about:
      "Run it any time to mark today as a win or a loss. At midnight it only changes the wallpaper.",
  },
  distance: {
    file: "Daymark Distance",
    about:
      "It sends your walking and running distance from Health when you connect your charger, so turn on **When Power Connects** too. When you press play, tap **Select All**, **Allow** and **Past 30 Days**, and choose **Always Allow** for sending. On iOS 26, add a second automation with **Charger**.",
  },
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
