import { hasRoomForQuote, type TDay } from "@daymark/core";
import { useDeferredValue, useMemo } from "react";

import { PANEL } from "../content";
import { designOf, previewOf, type IDraft } from "../design/draft";
import { platformOf } from "../design/phone/phones";
import type { TChange } from "../design/use-draft";
import type { IPhoto } from "../photo/photo";
import { PhonePreview } from "../preview/phone-preview";
import { CalendarFields } from "./fields/calendar-fields";
import { LockFields } from "./fields/lock-fields";
import { LookFields } from "./fields/look-fields";
import { PhotoFields } from "./fields/photo-fields";

interface IDesignStep {
  draft: IDraft;
  today: TDay;
  photo: IPhoto | undefined;
  onChange: TChange;
  onPhotoChange: (photo: IPhoto | undefined) => void;
}

export function DesignStep(props: IDesignStep) {
  const { draft, today, photo, onChange, onPhotoChange } = props;
  const result = useMemo(() => designOf(draft), [draft]);
  const shown = useMemo(() => previewOf(draft), [draft]);
  const preview = useDeferredValue(shown);

  return (
    <section className="part part-design">
      <h3>
        <span className="part-number">{1}</span>
        {PANEL.design}
      </h3>
      <div className="part-body fields">
        <CalendarFields draft={draft} result={result} onChange={onChange} />
        <PhotoFields photo={photo} onChange={onPhotoChange} />
        <LookFields
          draft={draft}
          photo={photo}
          isQuoteShown={!shown.ok || hasRoomForQuote(shown.design)}
          onChange={onChange}
        />
        <LockFields draft={draft} onChange={onChange} />
      </div>
      {preview.ok && (
        <PhonePreview
          design={preview.design}
          today={today}
          platform={platformOf(draft.phone)}
          photo={photo}
          onChange={onChange}
          onPhotoChange={onPhotoChange}
        />
      )}
    </section>
  );
}
