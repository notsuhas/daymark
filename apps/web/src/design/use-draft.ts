import { useCallback, useEffect, useRef, useState } from "react";

import { CALENDARS } from "../content/strings";
import { addressOf, draftFromAddress, type IDraft } from "./draft";

const SAVE_DELAY = 300;

const HOME_TITLE = document.title;

type TFields = Partial<IDraft>;

/** Takes a function when the new value builds on the current one. */
export type TChange = (change: TFields | ((current: IDraft) => TFields)) => void;

/** The front page starts as a life calendar. */
function calendarInAddress(): string {
  return window.location.pathname.slice(1) || "life";
}

export function useDraft(): [IDraft, TChange] {
  const [draft, setDraft] = useState(() => draftFromAddress(window.location));
  const [isTouched, setIsTouched] = useState(false);
  const calendar = useRef(calendarInAddress());

  const change = useCallback<TChange>((next) => {
    setIsTouched(true);
    setDraft((current) => ({ ...current, ...(typeof next === "function" ? next(current) : next) }));
  }, []);

  useEffect(() => {
    const restore = () => {
      // Only a change of calendar adds a page to go back to. Anything else is a jump down the page,
      // which keeps the design and saves it to the address again.
      if (calendarInAddress() === calendar.current) {
        setDraft((current) => ({ ...current }));

        return;
      }

      calendar.current = calendarInAddress();
      setIsTouched(false);
      setDraft(draftFromAddress(window.location));
    };

    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    const isHome = !isTouched && window.location.pathname === "/";

    document.title = isHome ? HOME_TITLE : CALENDARS[draft.cal].title;
  }, [draft.cal, isTouched]);

  useEffect(() => {
    if (!isTouched) return;

    // Browsers limit how often the address may change, and dragging changes the draft constantly.
    const timer = setTimeout(() => {
      const isOtherCalendar = calendarInAddress() !== draft.cal;
      const address = addressOf(draft) + window.location.hash;

      if (isOtherCalendar) window.history.pushState(null, "", address);
      else window.history.replaceState(null, "", address);

      calendar.current = draft.cal;
    }, SAVE_DELAY);

    return () => clearTimeout(timer);
  }, [draft, isTouched]);

  return [draft, change];
}
