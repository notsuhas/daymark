import { useCallback, useEffect, useRef, useState } from "react";

import { CALENDARS, type TCalendar } from "../content";
import { addressOf, draftFromAddress, type IDraft } from "./draft";
import { THIS_PHONE } from "./phone/this-phone";

const SAVE_DELAY = 300;
const HOME_TITLE = document.title;

type TFields = Partial<IDraft>;

/** Takes a function when the new value builds on the current one. */
export type TChange = (change: TFields | ((current: IDraft) => TFields)) => void;

interface IEditor {
  draft: IDraft;
  /** Whether the setup panel is open. The home page is the only address without a calendar. */
  isOpen: boolean;
  change: TChange;
  open: (calendar: TCalendar) => void;
  close: () => void;
}

function isCalendarAddress(): boolean {
  return window.location.pathname !== "/";
}

/** The design being made. The address holds it too, so a refresh or the Back button keeps it. */
export function useDraft(): IEditor {
  const [draft, setDraft] = useState(() => draftFromAddress(window.location, THIS_PHONE));
  const [isOpen, setIsOpen] = useState(isCalendarAddress);
  /** An edit the address doesn't hold yet. */
  const unsaved = useRef<IDraft>(undefined);

  const change = useCallback<TChange>((next) => {
    setDraft((current) => ({ ...current, ...(typeof next === "function" ? next(current) : next) }));
  }, []);

  const open = (cal: TCalendar) => {
    const next = { ...draft, cal };

    window.history.pushState(null, "", addressOf(next, THIS_PHONE));
    setDraft(next);
    setIsOpen(true);
  };

  const close = () => {
    window.history.pushState(null, "", "/");
    setIsOpen(false);
  };

  useEffect(() => {
    const restore = () => {
      const isNowOpen = isCalendarAddress();

      setIsOpen(isNowOpen);

      if (!isNowOpen) return;

      const isUnsaved = window.location.pathname === `/${unsaved.current?.cal}`;

      setDraft((isUnsaved && unsaved.current) || draftFromAddress(window.location, THIS_PHONE));
    };

    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    document.title = isOpen ? CALENDARS[draft.cal].title : HOME_TITLE;
  }, [draft.cal, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    // Browsers limit how often the address may change, and dragging changes the draft constantly.
    unsaved.current = draft;

    const timer = setTimeout(() => {
      unsaved.current = undefined;
      window.history.replaceState(null, "", addressOf(draft, THIS_PHONE));
    }, SAVE_DELAY);

    return () => clearTimeout(timer);
  }, [draft, isOpen]);

  return { draft, isOpen, change, open, close };
}
