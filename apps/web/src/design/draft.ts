import {
  DEVICES,
  formatDay,
  isTimeZone,
  dayInTimeZone,
  parseDesign,
  THEMES,
  type TDay,
  type TParsedDesign,
} from "@daymark/core";

import { DATE, LANGUAGE } from "../content";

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
  mark: "stroke" | "square" | "diamond" | "dot";
  now: "filled" | "outline";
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

/** Phones that aren't in the list, where the size is typed in. */
export const CUSTOM_PHONES = { iphone: "custom-iphone", android: "custom" } as const;
/** Leaves the zone out of the link, so the Worker uses the phone's location. */
export const FOLLOW_PHONE = "auto";
export const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
const DEFAULT_PHONE = "iphone-18-pro";
const GOAL_DAYS = 100;
const GOAL_SAMPLE = "Your goal";
const SAMPLE_AGE_DAYS = 30 * 365;
const PAIRS = [
  ["from", "to"],
  ["w", "h"],
];

export function todayIn(timeZone: string): TDay {
  return dayInTimeZone(new Date(), timeZone === FOLLOW_PHONE ? TIME_ZONE : timeZone);
}

export function todayHere(): TDay {
  return todayIn(TIME_ZONE);
}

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
    mark: "dot",
    now: "filled",
    ground: theme.ground,
    lived: theme.lived,
    today: theme.today,
    ahead: theme.ahead,
    ink: theme.lived,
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
  ["mark", ["stroke", "square", "diamond", "dot"]],
  ["now", ["filled", "outline"]],
  ["label", ["0", "1"]],
  ["quote", ["0", "1"]],
  ["clock", ["small", "regular", "tall"]],
  ["widgets", ["none", "top", "bottom"]],
]);

function isUsableZone(value: string): boolean {
  return value === FOLLOW_PHONE || isTimeZone(value);
}

/** Reads the address, so a refresh or a shared address keeps the design. */
export function draftFromAddress(location: Pick<Location, "pathname" | "search">): IDraft {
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

  return { ...draft, ...Object.fromEntries(saved) };
}

export function addressOf(draft: IDraft): string {
  const initial = new Map(Object.entries(defaults()));
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(draft)) {
    if (key !== "cal" && value !== initial.get(key)) query.set(key, value);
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
