import type { TDay } from "@daymark/core";
import { useDeferredValue, useMemo, useState } from "react";

import { FORM, LOOK } from "../content/strings";
import { designOf, platformOf, previewOf, type IDraft } from "../design/draft";
import type { TChange } from "../design/use-draft";
import { usePageTheme } from "../design/use-theme";
import type { IPhoto } from "../photo/photo";
import { PhonePreview } from "../preview/phone-preview";
import { CalendarFields } from "./calendar-fields";
import { LinkPanel } from "./link-panel";
import { LookFields } from "./look-fields";
import { PhotoFields } from "./photo-fields";

interface IStudio {
  draft: IDraft;
  today: TDay;
  onChange: TChange;
  onLinkChange: (link: string | undefined) => void;
}

export function Studio(props: IStudio) {
  const { draft, today, onChange, onLinkChange } = props;
  const [photo, setPhoto] = useState<IPhoto>();
  const result = useMemo(() => designOf(draft), [draft]);
  const shown = useMemo(() => previewOf(draft), [draft]);
  const preview = useDeferredValue(shown);

  usePageTheme(draft);

  return (
    <section className="studio" id="make">
      <div className="studio-facts">
        <h2>{FORM.title}</h2>
        <CalendarFields draft={draft} result={result} onChange={onChange} />
      </div>
      <div className="studio-preview">
        {preview.ok && (
          <PhonePreview
            design={preview.design}
            today={today}
            platform={platformOf(draft.phone)}
            photo={photo}
            onChange={onChange}
            onPhotoChange={setPhoto}
          />
        )}
      </div>
      <div className="studio-look">
        <h3>{LOOK.title}</h3>
        <LookFields draft={draft} photo={photo} onChange={onChange} />
        <PhotoFields photo={photo} onChange={setPhoto} />
        <LinkPanel result={result} photo={photo} onLinkChange={onLinkChange} />
      </div>
    </section>
  );
}
