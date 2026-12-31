import {
  DEVICES,
  formatDay,
  isTimeZone,
  parseDesign,
  THEMES,
  type TParsedDesign,
} from "@daymark/core";

import { DATE, LANGUAGE } from "../content";
import { FOLLOW_PHONE, TIME_ZONE, todayHere, todayIn } from "./today";

/** Everything the form holds. Kept as text, like the link it becomes. */
export interface IDraft {
  cal: "life" | "year" | "goal";
  born: string;
  years: string;
  group: "whole" | "months" | "quarters";
  title: string;
  from: string;
  to: string;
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
  quote: "0" | "1";
  clock: "small" | "regular" | "tall";
  stretch: string;
  widgets: "none" | "top" | "bottom";
  dx: string;
  dy: string;
  size: string;
}

export { FOLLOW_PHONE, TIME_ZONE, todayHere } from "./today";
/** Phones that aren't in the list, where the size is typed in. */
export const CUSTOM_PHONES = { iphone: "custom-iphone", android: "custom" } as const;
const DEFAULT_PHONE = "iphone-18-pro";
const GOAL_DAYS = 100;
const GOAL_SAMPLE = "Your goal";
const SAMPLE_AGE_DAYS = 30 * 365;
const PAIRS = [
  ["from", "to"],
  ["w", "h"],
];

export function platformOf(phone: string): "iphone" | "android" {
  if (phone === CUSTOM_PHONES.iphone) return "iphone";

  return DEVICES.find((device) => device.id === phone)?.platform ?? "android";
}

export function isCustom(phone: string): boolean {
  return Object.values<string>(CUSTOM_PHONES).includes(phone);
}

/** Switches the design to a phone. Only iPhones have the clock and widget settings. */
export function phoneFields(phone: string): Partial<IDraft> {
  const device = DEVICES.find(({ id }) => id === phone);
  const size = device && { w: String(device.width), h: String(device.height) };
  const lock = { clock: "regular", widgets: "none" } as const;

  return { phone, ...size, ...(platformOf(phone) === "android" && lock) };
}

function defaults(): IDraft {
  const phone = DEVICES.find((device) => device.id === DEFAULT_PHONE) ?? DEVICES[0];
  const [theme] = THEMES;

  return {
    cal: "life",
    born: "",
    years: "90",
    group: "whole",
    title: "",
    from: formatDay(todayHere()),
    to: formatDay(todayHere() + GOAL_DAYS),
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
    clock: "regular",
    stretch: "100",
    widgets: "none",
    dx: "0",
    dy: "0",
    size: "100",
  };
}

const CHOICES = new Map<string, readonly string[]>([
  ["cal", ["life", "year", "goal"]],
  ["group", ["whole", "months", "quarters"]],
  ["label", ["0", "1"]],
  ["quote", ["0", "1"]],
  ["clock", ["small", "regular", "tall"]],
  ["widgets", ["none", "top", "bottom"]],
]);

function isUsableZone(value: string): boolean {
  return value === FOLLOW_PHONE || isTimeZone(value);
}

/**
 * Reads the address, so a refresh or a shared address keeps the design. Without a phone in it, the
 * design is for the phone that the page is open on.
 */
export function draftFromAddress(
  location: Pick<Location, "pathname" | "search">,
  thisPhone?: Partial<IDraft>,
): IDraft {
  const draft = defaults();
  const query = new URLSearchParams(location.search);
  const path = location.pathname.slice(1);

  if (path) query.set("cal", path);

  const saved = Object.keys(draft).flatMap((key) => {
    const value = query.get(key);
    const isKnown =
      value !== null &&
      (CHOICES.get(key)?.includes(value) ?? (key !== "tz" || isUsableZone(value)));

    return isKnown ? [[key, value]] : [];
  });

  const phone = query.has("phone") ? undefined : thisPhone;

  return { ...draft, ...Object.fromEntries(saved), ...phone };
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

  return parseFields(new Map(Object.entries(draft)));
}

function parseFields(fields: ReadonlyMap<string, string>): TParsedDesign {
  const isFollowing = fields.get("tz") === FOLLOW_PHONE;

  return parseDesign({
    ...Object.fromEntries(fields),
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
