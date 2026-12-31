import { z } from "zod";

import { isTimeZone, parseDay } from "./dates";
import { GLYPHS } from "../text/glyphs.gen";
import { THEMES } from "../colors/themes";
import { LANGUAGES, WORDS, type IWords, type TLanguage } from "../words/words";

// Zod otherwise tries to compile validators with eval, which the site's security policy blocks.
z.config({ jitless: true });

export const MAX_TITLE_LENGTH = 32;
export const MAX_GOAL_DAYS = 1500;
const DEFAULT = THEMES[0];

type TProblem = keyof IWords["problems"];

/** The schema names each problem, and parseDesign says it in the link's language. */
const because = (problem: TProblem): string => problem;

const color = z
  .string()
  .regex(/^([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, because("color"))
  .transform((value) => value.toLowerCase());
const date = z.string().refine((value) => parseDay(value) !== undefined, because("date"));
const title = z
  .string()
  .trim()
  .min(1, because("noTitle"))
  .max(MAX_TITLE_LENGTH, because("longTitle"))
  .refine((value) => Array.from(value).every((char) => char in GLYPHS), because("titleLetters"));

const size = (min: number, max: number) =>
  z.coerce
    .number(because("size"))
    .int(because("size"))
    .min(min, because("size"))
    .max(max, because("size"));

const look = {
  lang: z.enum(LANGUAGES).default("en"),
  w: size(320, 2200),
  h: size(568, 3600),
  tz: z.string().max(64).refine(isTimeZone, because("zone")).optional(),
  mark: z.enum(["stroke", "square", "diamond", "dot"]).default("stroke"),
  now: z.enum(["filled", "outline"]).default("filled"),
  ground: z
    .string()
    .regex(/^[0-9a-fA-F]{6}$/, because("color"))
    .default(DEFAULT.ground),
  lived: color.default(DEFAULT.lived),
  today: color.default(DEFAULT.today),
  ahead: color.default(DEFAULT.ahead),
  ink: color.optional(),
  label: z.enum(["0", "1"]).default("1"),
  quote: z.enum(["0", "1"]).default("0"),
  /** Moves the grid by a percentage of the screen, and scales it. */
  dx: z.coerce.number().min(-60).max(60).default(0),
  dy: z.coerce.number().min(-60).max(60).default(0),
  size: z.coerce.number().min(40).max(140).default(100),
  /** How the phone's own clock and widgets are set up, so the grid can stay clear of them. */
  clock: z.enum(["small", "regular", "tall"]).default("regular"),
  /** How far a tall clock is pulled down, from 0 (regular) to 100 (as far as it goes). */
  stretch: z.coerce.number().min(0).max(100).default(100),
  widgets: z.enum(["none", "top", "bottom"]).default("none"),
};

const designSchema = z
  .discriminatedUnion("cal", [
    z.object({
      cal: z.literal("life"),
      born: date,
      years: z.coerce.number().int().min(60).max(100).default(90),
      ...look,
    }),
    z.object({
      cal: z.literal("year"),
      group: z.enum(["whole", "months", "quarters"]).default("whole"),
      ...look,
    }),
    z.object({ cal: z.literal("goal"), title, from: date, to: date, ...look }),
  ])
  .superRefine((design, context) => {
    if (design.h < design.w * 1.3) {
      context.addIssue({ code: "custom", path: ["h"], message: because("portrait") });
    }

    if (design.cal !== "goal") return;

    const length = (parseDay(design.to) ?? 0) - (parseDay(design.from) ?? 0);

    if (length < 1) {
      context.addIssue({
        code: "custom",
        path: ["to"],
        message: because("order"),
      });
    }

    if (length >= MAX_GOAL_DAYS) {
      context.addIssue({
        code: "custom",
        path: ["to"],
        message: because("longGoal"),
      });
    }
  });

export type TDesign = z.output<typeof designSchema>;
export type TDesignInput = z.input<typeof designSchema>;
export type TMark = TDesign["mark"];

export type TParsedDesign =
  | { ok: true; design: TDesign }
  | { ok: false; field: string; message: string };

export function parseDesign(input: unknown): TParsedDesign {
  const result = designSchema.safeParse(input);

  if (result.success) return { ok: true, design: result.data };

  const issue = result.error.issues[0];

  return {
    ok: false,
    field: String(issue?.path[0] ?? "cal"),
    message: explain(issue?.message, languageOf(input)),
  };
}

function languageOf(input: unknown): TLanguage {
  const isObject = typeof input === "object" && input !== null && "lang" in input;

  return LANGUAGES.find((language) => isObject && input.lang === language) ?? "en";
}

function explain(problem: string | undefined, language: TLanguage): string {
  const { longTitle, longGoal, ...problems } = WORDS[language].problems;

  if (problem === because("longTitle")) return longTitle(MAX_TITLE_LENGTH);
  if (problem === because("longGoal")) return longGoal(MAX_GOAL_DAYS);

  return new Map(Object.entries(problems)).get(problem ?? "") ?? problems.link;
}

export function designFromQuery(query: URLSearchParams): TParsedDesign {
  return parseDesign(Object.fromEntries(query));
}

export function designToQuery(design: TDesign): URLSearchParams {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(design)) {
    if (value !== undefined) query.set(key, String(value));
  }

  return query;
}
