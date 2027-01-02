import { designToQuery, readRecord, type TDay } from "@daymark/core";
import { useMemo, useState } from "react";

import type { ILogin } from "../account/use-account";
import { CALENDARS, GUIDES, LINK, PANEL, SETUP, SITE, type TPlatform } from "../content";
import { addressOf, designOf, withPhoto, type IDraft } from "../design/draft";
import { phoneFields, platformOf } from "../design/phone/phones";
import { THIS_PHONE } from "../design/phone/this-phone";
import type { TChange } from "../design/use-draft";
import type { IPhoto } from "../photo/photo";
import { Button } from "../ui/button";
import { CopyButton } from "../ui/copy-button";
import { Choice } from "../ui/fields/choice";
import { ReportLink } from "../ui/linked-text";
import { DesignStep } from "./design-step";
import { Films } from "./film/films";
import { GuideParts } from "./guide-parts";
import { DownloadApp } from "./link/app-links";
import { LinkBox, needsLogin } from "./link/link-box";
import { useUpload } from "./link/use-upload";
import { PhoneStep } from "./phone-step";

const FIRST_PHONE: Record<TPlatform, string> = {
  iphone: "iphone-18-pro",
  android: "samsung-galaxy-s26",
};

/** What a design has besides its fields. It stays while the sheet is closed. */
export interface ISession {
  hasPhone: boolean;
  photo: IPhoto | undefined;
}

interface ISetupPage {
  draft: IDraft;
  session: ISession;
  today: TDay;
  login: ILogin;
  onChange: TChange;
  onSession: (session: ISession) => void;
  onClose: () => void;
}

/** The address of a design without its phone, because the device that opens it knows its own. */
function addressElsewhere(draft: IDraft): string {
  const address = new URL(addressOf(draft), window.location.origin);

  for (const name of ["phone", "w", "h", "slot"]) address.searchParams.delete(name);

  return address.href;
}

/** Everything from designing the wallpaper to connecting the phone. */
export function SetupPage(props: ISetupPage) {
  const { session, today, login, onChange, onSession, onClose } = props;
  const { hasPhone, photo } = session;
  const [androidMethod, setAndroidMethod] = useState<"app" | "macrodroid">("app");
  const draft = useMemo(() => (photo ? withPhoto(props.draft) : props.draft), [photo, props.draft]);
  const result = useMemo(() => designOf(draft), [draft]);
  const uploads = useUpload(result.ok ? result.design : undefined, photo);
  const platform = platformOf(draft.phone);
  const method = platform === "iphone" ? "shortcuts" : androidMethod;
  const guide = GUIDES[method];
  const days = login.account?.days;
  const record = useMemo(
    () => (days && Object.keys(days).length > 0 ? readRecord(days) : undefined),
    [days],
  );

  const pickPlatform = (next: TPlatform) => {
    if (next !== platform) {
      const isThis = platformOf(THIS_PHONE?.phone ?? "") === next;

      onChange((isThis && THIS_PHONE) || phoneFields(FIRST_PHONE[next]));
    }

    onSession({ ...session, hasPhone: true });
  };

  const linkOf = (): string | undefined => {
    const { origin } = window.location;

    if (!result.ok) return undefined;
    if (photo) return uploads.path && !uploads.isStale ? origin + uploads.path : undefined;
    if (login.link) return login.link;

    return needsLogin(result)
      ? undefined
      : `${origin}/wallpaper.png?${designToQuery(result.design)}`;
  };
  const link = linkOf();

  if (!hasPhone) return <PhoneStep selected={THIS_PHONE && platform} onPick={pickPlatform} />;

  return (
    <div className="setup">
      <header className="setup-title">
        <p>{CALENDARS[draft.cal].name}</p>
        <h2>{PANEL.title}</h2>
        <p>{PANEL.lead(guide.app)}</p>
      </header>
      <DesignStep
        draft={draft}
        result={result}
        today={today}
        photo={photo}
        record={record}
        onChange={onChange}
        onPhotoChange={(next) => onSession({ ...session, photo: next })}
      />
      <section className="part">
        <h3>
          <span className="part-number">{2}</span>
          {PANEL.link}
        </h3>
        <div className="part-body link-part">
          <LinkBox
            result={result}
            hasPhoto={photo !== undefined}
            link={link}
            address={addressElsewhere(draft)}
            hasApp={method === "app"}
            uploads={uploads}
            login={login}
            slot={draft.slot === "" ? undefined : Number(draft.slot)}
            onSaved={(slot) => onChange({ slot: String(slot) })}
          />
        </div>
      </section>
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
        <Films method={method} place="panel" />
        <GuideParts
          parts={guide.parts}
          firstNumber={3}
          slots={{
            download: <DownloadApp />,
            link: link ? (
              <div className="link-box">
                <CopyButton text={link} variant="secondary" />
              </div>
            ) : (
              <p className="hint">{LINK.makeFirst}</p>
            ),
          }}
        />
      </div>
      <p className="hint">
        {SITE.stuck} <ReportLink />
      </p>
      <footer className="setup-end">
        <Button variant="ghost" size="l" onClick={() => onSession({ ...session, hasPhone: false })}>
          {PANEL.changePhone}
        </Button>
        <Button variant="primary" size="l" onClick={onClose}>
          {PANEL.done}
        </Button>
      </footer>
    </div>
  );
}
