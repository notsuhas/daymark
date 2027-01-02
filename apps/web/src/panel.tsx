import { StrictMode, useEffect } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import "./styles/ui/index.css";
import "./styles/guide/fold.css";
import "./styles/setup.css";
import "./styles/account/account.css";
import { useAccount } from "./account/use-account";
import { useDraft } from "./design/use-draft";
import { useToday } from "./design/use-today";
import { showVisitor } from "./home/live";
import { pageOf, type TPage } from "./home/opener";
import { SetupPanel } from "./setup/setup-panel";

/** Follows the buttons on the front page, which React doesn't draw. */
function useOpeners(open: (page: TPage) => void) {
  useEffect(() => {
    const listen = (event: MouseEvent) => {
      const page = pageOf(event);

      if (!page) return;

      event.preventDefault();
      open(page);
    };

    document.addEventListener("click", listen);

    return () => document.removeEventListener("click", listen);
  }, [open]);
}

function App() {
  const { draft, page, change, open, edit, close } = useDraft();
  const login = useAccount();
  const { born, tz } = draft;
  const today = useToday(tz);

  useOpeners(open);
  useEffect(() => showVisitor(born, tz), [born, tz]);

  return (
    <SetupPanel
      draft={draft}
      today={today}
      page={page}
      login={login}
      onChange={change}
      onEdit={edit}
      onClose={close}
    />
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
