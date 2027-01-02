import type { TLanguage } from "@daymark/core";

import * as en from "./en";

import type { IGuide } from "./types";

export type * from "./types";

/** The same text in another language: any words, but every key and the same functions. */
type TTranslated<T> = T extends string
  ? string
  : T extends IGuide
    ? IGuide
    : T extends (...values: infer V) => string
      ? (...values: V) => string
      : { readonly [K in keyof T]: TTranslated<T[K]> };

const TEXT: Record<TLanguage, TTranslated<typeof en>> = { en };

/** The one place that chooses the site's language. New links use it too. */
export const LANGUAGE: TLanguage = "en";

export const {
  ACCOUNT,
  CALENDARS,
  COLOR,
  DATE,
  EDIT,
  FEATURES,
  FILM,
  FORM,
  GUIDES,
  HERO,
  HOW,
  KEEP,
  LINK,
  LOCK,
  LOOK,
  MEANING,
  NOTES,
  PANEL,
  PHONE_CODE,
  PHOTO,
  PREVIEW,
  QUESTIONS,
  QUESTIONS_TITLE,
  SEARCH,
  SETUP,
  SHORTCUTS,
  SHOWCASE,
  SITE,
  WEEKS,
  WISDOM,
  WORDING,
  ZONE,
} = TEXT[LANGUAGE];
