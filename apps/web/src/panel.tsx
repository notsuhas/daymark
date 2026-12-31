import { StrictMode, useEffect } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import "./styles/ui/index.css";
import "./styles/setup.css";
import type { TCalendar } from "./content";
import { useDraft } from "./design/use-draft";
import { useToday } from "./design/use-today";
import { showVisitor } from "./home/live";
import { calendarOf } from "./home/opener";
import { SetupPanel } from "./setup/setup-panel";

/** Follows the buttons on the front page, which React doesn't draw. */
function useOpeners(open: (calendar: TCalendar) => void) {
  useEffect(() => {
    const listen = (event: MouseEvent) => {
      const calendar = calendarOf(event);

      if (!calendar) return;

      event.preventDefault();
      open(calendar);
    };

    document.addEventListener("click", listen);

    return () => document.removeEventListener("click", listen);
  }, [open]);
}

function App() {
  const { draft, isOpen, change, open, close } = useDraft();
  const { born, tz } = draft;
  const today = useToday(tz);

  useOpeners(open);
  useEffect(() => showVisitor(born, tz), [born, tz]);

  return (
    <SetupPanel draft={draft} today={today} isOpen={isOpen} onChange={change} onClose={close} />
  );
}

export function mountPanel() {
  const root = document.getElementById("panel");

  if (!root) throw new Error("The page has no place for the panel");

  // The caller has just stopped following the buttons. A press before React listens to them
  // would leave the page, so this can't wait for React's own time.
  flushSync(() =>
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  );
}
