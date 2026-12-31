import { useCallback, useEffect, useState } from "react";

import { CALENDARS } from "../content/strings";
import { addressOf, draftFromAddress, type IDraft } from "./draft";

const SAVE_DELAY = 300;

export type TChange = (change: Partial<IDraft>) => void;

export function useDraft(): [IDraft, TChange] {
  const [draft, setDraft] = useState(() => draftFromAddress(window.location));
  const [isTouched, setIsTouched] = useState(false);

  const change = useCallback<TChange>((next) => {
    setIsTouched(true);
    setDraft((current) => ({ ...current, ...next }));
  }, []);

  useEffect(() => {
    const restore = () => {
      setIsTouched(false);
      setDraft(draftFromAddress(window.location));
    };

    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    if (!isTouched) return;

    document.title = CALENDARS[draft.cal].title;

    // Browsers limit how often the address may change, and dragging changes the draft constantly.
    const timer = setTimeout(() => {
      const isOtherCalendar = window.location.pathname !== `/${draft.cal}`;
      const address = addressOf(draft) + window.location.hash;

      if (isOtherCalendar) window.history.pushState(null, "", address);
      else window.history.replaceState(null, "", address);
    }, SAVE_DELAY);

    return () => clearTimeout(timer);
  }, [draft, isTouched]);

  return [draft, change];
}
