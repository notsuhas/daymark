import { THEMES } from "@daymark/core";
import { useEffect } from "react";

import type { IDraft } from "./draft";

const ROLES = ["ground", "lived", "today", "ahead"] as const;

export function themeOf(draft: IDraft) {
  return THEMES.find((theme) => ROLES.every((role) => theme[role] === draft[role]));
}

/** The page wears the chosen theme. Custom colors stay on the phone, since they may not be legible. */
export function usePageTheme(draft: IDraft) {
  const theme = themeOf(draft);

  useEffect(() => {
    if (!theme) return;

    const root = document.documentElement;

    for (const role of ROLES) root.style.setProperty(`--${role}`, `#${theme[role]}`);

    root.style.colorScheme = theme.isLight ? "light" : "dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", `#${theme.ground}`);
  }, [theme]);
}
