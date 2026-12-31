import { DEVICES, type TDay } from "@daymark/core";
import { useState } from "react";

import { GUIDES } from "../content/setup";
import { CALENDARS, PANEL, type TPlatform } from "../content/strings";
import { designOf, phoneFields, platformOf, type IDraft } from "../design/draft";
import type { TChange } from "../design/use-draft";
import type { IPhoto } from "../photo/photo";
import { Button } from "../ui/button";
import { Panel } from "../ui/panel";
import { DesignStep } from "./design-step";
import { GuideParts } from "./guide-parts";
import { LinkBox } from "./link-box";
import { PhoneStep } from "./phone-step";

const FIRST_PHONE: Record<TPlatform, string> = {
  iphone: "iphone-18-pro",
  android: "samsung-galaxy-s26",
};

interface ISetupPanel {
  draft: IDraft;
  today: TDay;
  isOpen: boolean;
  onChange: TChange;
  onClose: () => void;
}

/** Everything from picking a phone to pasting the link, over the home page. */
export function SetupPanel(props: ISetupPanel) {
  const { draft, today, isOpen, onChange, onClose } = props;
  // An address with details in it was already set up for a phone.
  const [hasPhone, setHasPhone] = useState(() => window.location.search !== "");
  const [photo, setPhoto] = useState<IPhoto>();
  const platform = platformOf(draft.phone);
  const guide = GUIDES[platform];

  const pickPlatform = (next: TPlatform) => {
    const device = DEVICES.find((candidate) => candidate.id === FIRST_PHONE[next]);

    if (next !== platform && device) onChange(phoneFields(device));

    setHasPhone(true);
  };

  return (
    <Panel
      isOpen={isOpen}
      label={CALENDARS[draft.cal].name}
      onOpenChange={(isNowOpen) => {
        if (!isNowOpen) onClose();
      }}
    >
      {hasPhone ? (
        <div className="setup">
          <header className="setup-title">
            <p>{CALENDARS[draft.cal].name}</p>
            <h2>{PANEL.title}</h2>
            <p>{PANEL.lead(guide.app)}</p>
          </header>
          <DesignStep
            draft={draft}
            today={today}
            photo={photo}
            onChange={onChange}
            onPhotoChange={setPhoto}
          />
          <div className="setup-guide">
            <GuideParts
              parts={guide.parts}
              firstNumber={2}
              link={<LinkBox result={designOf(draft)} photo={photo} />}
            />
          </div>
          <footer className="setup-end">
            <Button variant="ghost" size="l" onClick={() => setHasPhone(false)}>
              {PANEL.changePhone}
            </Button>
            <Button variant="primary" size="l" onClick={onClose}>
              {PANEL.done}
            </Button>
          </footer>
        </div>
      ) : (
        <PhoneStep onPick={pickPlatform} />
      )}
    </Panel>
  );
}
