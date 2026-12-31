import { PANEL } from "./content/strings";
import { useDraft } from "./design/use-draft";
import { useToday } from "./design/use-today";
import { Home } from "./home/home";
import { useSetupPanel } from "./setup/use-setup-panel";

export function App() {
  const { draft, isOpen, change, open, close } = useDraft();
  const today = useToday(draft.tz);
  const { Panel, isMissing } = useSetupPanel(isOpen);

  return (
    <>
      <Home born={draft.born} today={today} onOpen={open} />
      {Panel && (
        <Panel draft={draft} today={today} isOpen={isOpen} onChange={change} onClose={close} />
      )}
      {isMissing && (
        <p className="load-problem" role="alert">
          {PANEL.missing} <a href={window.location.href}>{PANEL.reload}</a>
        </p>
      )}
    </>
  );
}
