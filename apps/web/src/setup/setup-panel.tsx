import type { TDay } from "@daymark/core";
import { useState } from "react";

import { MinePage } from "../account/mine-page";
import type { ILogin } from "../account/use-account";
import { ACCOUNT, CALENDARS } from "../content";
import type { IDraft } from "../design/draft";
import { THIS_PHONE } from "../design/phone/this-phone";
import type { TChange } from "../design/use-draft";
import { OPENER, type TPage } from "../home/opener";
import { Panel } from "../ui/panel";
import { SetupPage, type ISession } from "./setup-page";

interface ISetupPanel {
  draft: IDraft;
  today: TDay;
  page: TPage | undefined;
  login: ILogin;
  onChange: TChange;
  onEdit: (query: string, slot?: number) => void;
  onClose: () => void;
}

/** The sheet over the front page. It holds either a calendar being made or the saved wallpaper. */
export function SetupPanel(props: ISetupPanel) {
  const { draft, today, page, login, onChange, onEdit, onClose } = props;
  const [last, setLast] = useState(page);
  // A phone is recognized, and an address with details in it was already set up for one.
  const [session, setSession] = useState<ISession>(() => ({
    hasPhone: THIS_PHONE !== undefined || window.location.search !== "",
    photo: undefined,
  }));

  // What was open stays in the sheet while it slides away.
  if (page && page !== last) setLast(page);

  const shown = page ?? last ?? draft.cal;

  return (
    <Panel
      isOpen={page !== undefined}
      label={shown === "mine" ? ACCOUNT.title : CALENDARS[draft.cal].name}
      returnTo={`${OPENER}[data-page="${shown}"]`}
      onOpenChange={(isNowOpen) => {
        if (!isNowOpen) onClose();
      }}
    >
      {shown === "mine" ? (
        <MinePage
          login={login}
          today={today}
          onEdit={(query, slot) => {
            // A saved design has its phone, and no photo.
            setSession({ hasPhone: true, photo: undefined });
            onEdit(query, slot);
          }}
        />
      ) : (
        <SetupPage
          draft={draft}
          today={today}
          login={login}
          session={session}
          onChange={onChange}
          onSession={setSession}
          onClose={onClose}
        />
      )}
    </Panel>
  );
}
