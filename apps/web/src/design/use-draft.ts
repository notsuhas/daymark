import { useCallback, useEffect, useRef, useState } from "react";

import { ACCOUNT, CALENDARS } from "../content";
import { pageAt, type TPage } from "../home/opener";
import { addressOf, draftFromAddress, type IDraft } from "./draft";
import { THIS_PHONE } from "./phone/this-phone";

const SAVE_DELAY = 300;
const HOME_TITLE = document.title;

type TFields = Partial<IDraft>;

/** Takes a function when the new value builds on the current one. */
export type TChange = (change: TFields | ((current: IDraft) => TFields)) => void;

interface IEditor {
  draft: IDraft;
  /** What the panel shows. It's closed without a page. */
  page: TPage | undefined;
  change: TChange;
  /** A calendar starts a new design that keeps the look of the last one. */
  open: (page: TPage) => void;
  /** Opens a saved design, or a new one that starts from it when it has no slot. */
  edit: (query: string, slot?: number) => void;
  close: () => void;
}

const pageHere = () => pageAt(window.location.pathname);

/** The design being made. The address holds it too, so a refresh or the Back button keeps it. */
export function useDraft(): IEditor {
  const [draft, setDraft] = useState(() => draftFromAddress(window.location, THIS_PHONE));
  const [page, setPage] = useState(pageHere);
  /** An edit the address doesn't hold yet. */
  const unsaved = useRef<IDraft>(undefined);
  const isDesigning = page !== undefined && page !== "mine";

  const change = useCallback<TChange>((next) => {
    setDraft((current) => ({ ...current, ...(typeof next === "function" ? next(current) : next) }));
  }, []);

  const show = (next: TPage, address: string) => {
    window.history.pushState(null, "", address);
    setPage(next);
  };

  const open = (next: TPage) => {
    if (next === "mine") {
      show(next, "/mine");

      return;
    }

    const started = { ...draft, cal: next, slot: "" };

    show(next, addressOf(started, THIS_PHONE));
    setDraft(started);
  };

  const edit = (query: string, slot?: number) => {
    const fields = new URLSearchParams(query);

    if (slot !== undefined) fields.set("slot", String(slot));

    const saved = draftFromAddress({ pathname: `/${fields.get("cal")}`, search: `?${fields}` });

    show(saved.cal, addressOf(saved, THIS_PHONE));
    setDraft(saved);
  };

  const close = () => {
    window.history.pushState(null, "", "/");
    setPage(undefined);
  };

  useEffect(() => {
    const restore = () => {
      const next = pageHere();

      setPage(next);

      if (!next || next === "mine") return;

      const isUnsaved = next === unsaved.current?.cal;

      setDraft((isUnsaved && unsaved.current) || draftFromAddress(window.location, THIS_PHONE));
    };

    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    const titles = { mine: ACCOUNT.page, home: HOME_TITLE };

    document.title = isDesigning ? CALENDARS[draft.cal].title : titles[page ?? "home"];
  }, [draft.cal, isDesigning, page]);

  useEffect(() => {
    if (!isDesigning) return;

    // Browsers limit how often the address may change, and dragging changes the draft constantly.
    unsaved.current = draft;

    const timer = setTimeout(() => {
      unsaved.current = undefined;
      window.history.replaceState(null, "", addressOf(draft, THIS_PHONE));
    }, SAVE_DELAY);

    return () => clearTimeout(timer);
  }, [draft, isDesigning]);

  return { draft, page, change, open, edit, close };
}
