import {
  DEVICES,
  formatDay,
  isTimeZone,
  parseDay,
  parseDesign,
  splitMilestones,
  THEMES,
  type TParsedDesign,
  writeMilestones,
} from "@daymark/core";

import { DATE, LANGUAGE } from "../content";
import { CUSTOM_PHONES, phoneOfSize } from "./phone/phones";
import { FOLLOW_PHONE, TIME_ZONE, todayHere, todayIn } from "./today";

/** Everything the form holds. Kept as text, like the link it becomes. */
export interface IDraft {
  cal: "life" | "year" | "goal";
  born: string;
  years: string;
  chapters: string;
  span: "year" | "quarter" | "month" | "week";
  group: "whole" | "months" | "quarters";
  title: string;
  from: string;
  to: string;
  dates: string;
  phone: string;
  tz: string;
  w: string;
  h: string;
  ground: string;
  lived: string;
  today: string;
  ahead: string;
  ink: string;
  label: "0" | "1";
  quote: "0" | "1" | "own";
  note: string;
  track: "none" | "wins" | "distance";
  unit: "km" | "mi";
  win: string;
  loss: string;
  sky: "0" | "1";
  clock: "small" | "regular" | "tall";
  stretch: string;
  widgets: "none" | "top" | "bottom";
  dx: string;
  dy: string;
  size: string;
  /** The place of the saved design that is being changed, or "" for a new one. */
  slot: string;
}

export { FOLLOW_PHONE, TIME_ZONE, todayHere } from "./today";
const DEFAULT_PHONE = "iphone-18-pro";
const GOAL_DAYS = 100;
export const EARLIEST_BIRTH = "1900-01-01";
/** A photo is stored with its dots already in it, so nothing else about them can change. */
const WITH_PHOTO = { span: "year", track: "none", sky: "0", chapters: "", dates: "" } as const;
const GOAL_SAMPLE = "Your goal";
const SAMPLE_AGE_DAYS = 30 * 365;
const PAIRS = [
  ["from", "to"],
  ["w", "h"],
];

function defaults(): IDraft {
  const phone = DEVICES.find((device) => device.id === DEFAULT_PHONE) ?? DEVICES[0];
  const [theme] = THEMES;

  return {
    cal: "life",
    born: "",
    years: "90",
    chapters: "",
    span: "year",
    group: "whole",
    title: "",
    from: formatDay(todayHere()),
    to: formatDay(todayHere() + GOAL_DAYS),
    dates: "",
    phone: phone?.id ?? CUSTOM_PHONES.android,
    tz: TIME_ZONE,
    w: String(phone?.width ?? 1206),
    h: String(phone?.height ?? 2622),
    ground: theme.ground,
    lived: theme.lived,
    today: theme.today,
    ahead: theme.ahead,
    ink: theme.ink,
    label: "1",
    quote: "0",
    note: "",
    track: "none",
    unit: "km",
    win: "3ddc97",
    loss: "e5484d",
    sky: "0",
    clock: "regular",
    stretch: "100",
    widgets: "none",
    dx: "0",
    dy: "0",
    size: "100",
    slot: "",
  };
}

const CHOICES = new Map<string, readonly string[]>([
  ["cal", ["life", "year", "goal"]],
  ["span", ["year", "quarter", "month", "week"]],
  ["group", ["whole", "months", "quarters"]],
  ["label", ["0", "1"]],
  ["quote", ["0", "1", "own"]],
  ["track", ["none", "wins", "distance"]],
  ["unit", ["km", "mi"]],
  ["sky", ["0", "1"]],
  ["clock", ["small", "regular", "tall"]],
  ["widgets", ["none", "top", "bottom"]],
]);

function isUsableZone(value: string): boolean {
  return value === FOLLOW_PHONE || isTimeZone(value);
}

/**
 * Reads the address, so a refresh or a shared address keeps the design. Without a phone or
 * a size in it, the design is for the phone that the page is open on.
 */
export function draftFromAddress(
  location: Pick<Location, "pathname" | "search">,
  thisPhone?: Partial<IDraft>,
): IDraft {
  const draft = defaults();
  const query = new URLSearchParams(location.search);
  const path = location.pathname.replaceAll("/", "");

  if (path) query.set("cal", path);

  const saved = Object.keys(draft).flatMap((key) => {
    const value = query.get(key);
    const isKnown =
      value !== null &&
      (CHOICES.get(key)?.includes(value) ?? (key !== "tz" || isUsableZone(value)));

    return isKnown ? [[key, value]] : [];
  });

  const design = { ...draft, ...Object.fromEntries(saved) };

  if (query.has("phone")) return design;
  // It comes from the link of a finished wallpaper, which has a size but no phone.
  if (query.has("w") && query.has("h")) {
    const hasLock = design.clock !== "regular" || design.widgets !== "none";

    return { ...design, phone: phoneOfSize(design.w, design.h, hasLock) };
  }

  return { ...design, ...thisPhone };
}

/**
 * An address without details asks for the phone, so an untouched design has none. After that, one
 * made on a phone always names it, or another phone would open the design as its own.
 */
export function addressOf(draft: IDraft, thisPhone?: Partial<IDraft>): string {
  const initial = new Map(Object.entries(defaults()));
  const untouched = new Map(Object.entries({ ...defaults(), ...thisPhone, cal: draft.cal }));
  const query = new URLSearchParams();

  if (Object.entries(draft).every(([key, value]) => value === untouched.get(key)))
    return `/${draft.cal}`;

  for (const [key, value] of Object.entries(draft)) {
    const isNeeded = value !== initial.get(key) || (key === "phone" && thisPhone);

    if (key !== "cal" && isNeeded) query.set(key, value);
  }

  const search = query.toString();

  return `/${draft.cal}${search ? `?${search}` : ""}`;
}

export function designOf(draft: IDraft): TParsedDesign {
  // Dates are text like 1998-04-12, so they compare in order.
  if (draft.cal === "life" && draft.born > formatDay(todayIn(draft.tz)))
    return { ok: false, field: "born", message: DATE.futureBirthday };
  if (draft.cal === "life" && draft.born && draft.born < EARLIEST_BIRTH)
    return { ok: false, field: "born", message: DATE.tooEarly("1900") };

  return parseFields(new Map(Object.entries(draft)));
}

/** Leaves out chapters and dates that someone is still typing. */
function finished(text = ""): string {
  return writeMilestones(
    splitMilestones(text).filter(({ name, from }) => name.trim() && parseDay(from) !== undefined),
  );
}

/** What can be drawn over a photo. */
export function withPhoto(draft: IDraft): IDraft {
  return { ...draft, ...WITH_PHOTO };
}

function parseFields(fields: ReadonlyMap<string, string>): TParsedDesign {
  const isFollowing = fields.get("tz") === FOLLOW_PHONE;

  return parseDesign({
    ...Object.fromEntries(fields),
    chapters: finished(fields.get("chapters")),
    dates: finished(fields.get("dates")),
    lang: LANGUAGE,
    ...(isFollowing ? { tz: undefined } : {}),
  });
}

/** Swaps each unusable field for a sample, so the preview always has something to show. */
export function previewOf(draft: IDraft): TParsedDesign {
  const samples = new Map(
    Object.entries({
      ...defaults(),
      born: formatDay(todayHere() - SAMPLE_AGE_DAYS),
      title: GOAL_SAMPLE,
    }),
  );
  const fields = new Map(Object.entries(draft));
  let parsed = designOf(draft);

  for (let tries = 0; !parsed.ok && tries < fields.size; tries++) {
    // Dates and sizes only make sense in pairs.
    const pair = PAIRS.find((names) => names.includes(parsed.ok ? "" : parsed.field));

    for (const name of pair ?? [parsed.field]) fields.set(name, samples.get(name) ?? "");

    parsed = parseFields(fields);
  }

  return parsed;
}
