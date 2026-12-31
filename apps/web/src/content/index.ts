import type { TLanguage } from "@daymark/core";

import * as en from "./en";

export type * from "./types";

/** The same text in another language: any words, but every key and the same functions. */
type TTranslated<T> = T extends string
  ? string
  : T extends (...values: infer V) => string
    ? (...values: V) => string
    : { readonly [K in keyof T]: TTranslated<T[K]> };

const TEXT: Record<TLanguage, TTranslated<typeof en>> = { en };

/** The one place that chooses the site's language. New links use it too. */
export const LANGUAGE: TLanguage = "en";
export const REPO = "https://github.com/notsuhas/daymark";

export const {
  CALENDARS,
  COLOR,
  DATE,
  FORM,
  GUIDES,
  HERO,
  HOW,
  LINK,
  LOCK,
  LOOK,
  PANEL,
  PHOTO,
  PREVIEW,
  QUESTIONS,
  QUESTIONS_TITLE,
  SEARCH,
  SETUP,
  SHOWCASE,
  SITE,
  ZONE,
} = TEXT[LANGUAGE];
