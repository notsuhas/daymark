import { THEMES } from "@daymark/core";

import type { IDraft } from "./draft";

const ROLES = ["ground", "lived", "today", "ahead"] as const;

/** The ready-made theme a design uses, or nothing once a color has been changed. */
export function themeOf(draft: IDraft) {
  return THEMES.find((theme) => ROLES.every((role) => theme[role] === draft[role]));
}
