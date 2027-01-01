import type { TDay } from "@daymark/core";
import { useState } from "react";

import { CALENDARS, GUIDES, PANEL, SETUP, type TPlatform } from "../content";
import { OPENER } from "../home/opener";
import { designOf, type IDraft } from "../design/draft";
import { phoneFields, platformOf } from "../design/phone/phones";
import { THIS_PHONE } from "../design/phone/this-phone";
import type { TChange } from "../design/use-draft";
import type { IPhoto } from "../photo/photo";
import { Button } from "../ui/button";
import { Choice } from "../ui/fields/choice";
import { Panel } from "../ui/panel";
import { DownloadApp } from "./app-links";
import { DesignStep } from "./design-step";
import { FilmCard } from "./film/film-card";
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
  const [androidMethod, setAndroidMethod] = useState<"app" | "macrodroid">("app");
  const method = platform === "iphone" ? "shortcuts" : androidMethod;
  const guide = GUIDES[method];

  const pickPlatform = (next: TPlatform) => {
    if (next !== platform) {
      const isThis = platformOf(THIS_PHONE?.phone ?? "") === next;

      onChange((isThis && THIS_PHONE) || phoneFields(FIRST_PHONE[next]));
    }

    setHasPhone(true);
  };

  return (
    <Panel
      isOpen={isOpen}
      label={CALENDARS[draft.cal].name}
      returnTo={`${OPENER}[data-calendar="${draft.cal}"]`}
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
          {platform === "android" && (
            <Choice
              label={SETUP.method}
              value={androidMethod}
              options={(["app", "macrodroid"] as const).map((value) => ({
                value,
                label: SETUP.methods[value],
              }))}
              onChange={setAndroidMethod}
            />
          )}
          <div className="setup-guide">
            {method === "shortcuts" && <FilmCard id="panel-film" />}
            <GuideParts
              parts={guide.parts}
              firstNumber={2}
              slots={{
                download: <DownloadApp />,
                link: <LinkBox result={designOf(draft)} photo={photo} hasApp={method === "app"} />,
              }}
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
        <PhoneStep selected={THIS_PHONE && platform} onPick={pickPlatform} />
      )}
    </Panel>
  );
}
