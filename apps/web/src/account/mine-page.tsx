import type { TDay } from "@daymark/core";
import { useState } from "react";

import { ACCOUNT } from "../content";
import { PhoneCode } from "../setup/link/phone-code";
import { Button, lookOf } from "../ui/button";
import { LinkRow } from "../setup/link/link-row";
import { DayNotes } from "./day-notes";
import { SavedDesigns } from "./saved-designs";
import type { ILogin } from "./use-account";

interface IMinePage {
  login: ILogin;
  today: TDay;
  onEdit: (query: string, slot?: number) => void;
}

/** The saved wallpaper: its link, its designs and a note for each day. */
export function MinePage(props: IMinePage) {
  const { login, today, onEdit } = props;
  const { account, link, key, isBusy, problem } = login;

  return (
    <div className="setup mine">
      <header className="setup-title">
        <h2>{ACCOUNT.title}</h2>
        <p>{account ? ACCOUNT.lead : ACCOUNT.logInLead}</p>
      </header>
      {!account && (
        <div className="link-actions">
          <Button size="l" disabled={isBusy} onClick={() => void login.logIn()}>
            {key && isBusy ? ACCOUNT.loading : ACCOUNT.logIn}
          </Button>
          <a className={lookOf({ variant: "ghost", size: "l" })} href="/#calendars">
            {ACCOUNT.start}
          </a>
        </div>
      )}
      <p className="error" role="alert" hidden={!problem}>
        {problem}
      </p>
      {account && link && key && (
        <>
          <DayNotes account={account} today={today} isBusy={isBusy} onNote={login.note} />
          <SavedDesigns
            account={account}
            today={today}
            isBusy={isBusy}
            onEdit={onEdit}
            onSave={login.save}
          />
          <section>
            <LinkRow link={link} hasApp />
            <PhoneCode isPrivate address={`${window.location.origin}/mine#${key}`} />
          </section>
          <footer className="setup-end">
            <Button variant="ghost" onClick={login.logOut}>
              {ACCOUNT.logOut}
            </Button>
            <DeleteAll isBusy={isBusy} onDelete={login.remove} />
          </footer>
        </>
      )}
    </div>
  );
}

function DeleteAll(props: { isBusy: boolean; onDelete: () => Promise<boolean> }) {
  const [isAsking, setIsAsking] = useState(false);

  if (!isAsking)
    return (
      <Button variant="ghost" onClick={() => setIsAsking(true)}>
        {ACCOUNT.delete}
      </Button>
    );

  return (
    <div className="mine-delete" role="group" aria-label={ACCOUNT.delete}>
      <p className="hint">{ACCOUNT.deleteHint}</p>
      <div className="link-actions">
        <Button
          variant="secondary"
          disabled={props.isBusy}
          onClick={() => void props.onDelete().then(() => setIsAsking(false))}
        >
          {ACCOUNT.deleteNow}
        </Button>
        <Button variant="ghost" onClick={() => setIsAsking(false)}>
          {ACCOUNT.keep}
        </Button>
      </div>
    </div>
  );
}
