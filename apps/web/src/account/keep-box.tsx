import { ACCOUNT, KEEP } from "../content";
import { Button, lookOf } from "../ui/button";
import { MAX_DESIGNS } from "./saved-designs";
import type { ILogin } from "./use-account";

interface IKeepBox {
  login: ILogin;
  /** The finished design, as the query of a link. */
  design: string;
  /** Which of the saved designs is being changed, or undefined for a new one. */
  slot: number | undefined;
  /** Notes are stored, so a design with notes only works with a login. */
  isNeeded: boolean;
  onSaved: (slot: number) => void;
}

/** Puts the design behind a login, or saves it there. */
export function KeepBox(props: IKeepBox) {
  const { login, design, slot, isNeeded, onSaved } = props;
  const { account, isBusy, problem } = login;
  const notice = <Notice problem={problem} />;

  if (!account) {
    return (
      <div className="keep-box">
        {!isNeeded && <strong>{KEEP.title}</strong>}
        <p className="hint">{isNeeded ? KEEP.needed : KEEP.lead}</p>
        <div className="link-actions">
          <Button
            variant={isNeeded ? "primary" : "secondary"}
            disabled={isBusy}
            onClick={() => void login.create(design).then((isDone) => isDone && onSaved(0))}
          >
            {KEEP.create}
          </Button>
          <Button variant="ghost" disabled={isBusy} onClick={() => void login.logIn()}>
            {KEEP.logIn}
          </Button>
        </div>
        {notice}
      </div>
    );
  }

  const { designs } = account;
  const saved = slot === undefined ? undefined : designs[slot];
  const isSaved = saved === design;
  const isFull = saved === undefined && designs.length >= MAX_DESIGNS;

  const save = async () => {
    const place = saved === undefined ? designs.length : (slot ?? 0);

    if (await login.save(designs.toSpliced(place, 1, design))) onSaved(place);
  };

  return (
    <div className="keep-box">
      <p className="hint" role="status">
        {isSaved && KEEP.saved}
        {isFull && KEEP.full}
        {!isSaved && !isFull && KEEP.unsaved}
      </p>
      <div className="link-actions">
        {!isSaved && !isFull && (
          <Button disabled={isBusy} onClick={() => void save()}>
            {saved === undefined ? KEEP.add : KEEP.save}
          </Button>
        )}
        <a
          className={lookOf({ variant: isSaved ? "secondary" : "ghost" })}
          href="/mine"
          data-page="mine"
        >
          {ACCOUNT.title}
        </a>
      </div>
      {notice}
    </div>
  );
}

function Notice({ problem }: { problem: string | undefined }) {
  return (
    <p className="error" role="alert" hidden={!problem}>
      {problem}
    </p>
  );
}
