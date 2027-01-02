import {
  hasRoomForQuote,
  splitMilestones,
  type TDay,
  type TParsedDesign,
  type TRecord,
} from "@daymark/core";
import { useDeferredValue, useMemo } from "react";

import { MEANING, PANEL, PHOTO, WORDING } from "../content";
import { previewOf, type IDraft } from "../design/draft";
import { platformOf } from "../design/phone/phones";
import { THIS_PHONE } from "../design/phone/this-phone";
import type { TChange } from "../design/use-draft";
import type { IPhoto } from "../photo/photo";
import { PhonePreview } from "../preview/phone-preview";
import { phoneName } from "../ui/fields/phone-picker";
import { Fold } from "../ui/fold";
import { CalendarFields } from "./fields/calendar-fields";
import { LookFields } from "./fields/look-fields";
import { MilestoneFields } from "./fields/milestone-fields";
import { PhoneFields } from "./fields/phone-fields";
import { PhotoFields } from "./fields/photo-fields";
import { TrackFields } from "./fields/track-fields";
import { WordsFields } from "./fields/words-fields";

interface IDesignStep {
  draft: IDraft;
  result: TParsedDesign;
  today: TDay;
  photo: IPhoto | undefined;
  /** What was noted so far, or undefined when the preview has to make it up. */
  record: TRecord | undefined;
  onChange: TChange;
  onPhotoChange: (photo: IPhoto | undefined) => void;
}

/** The few things everyone has to choose come first. The rest starts folded. */
export function DesignStep(props: IDesignStep) {
  const { draft, result, today, photo, record, onChange, onPhotoChange } = props;
  const shown = useMemo(() => previewOf(draft), [draft]);
  const preview = useDeferredValue(shown);
  const isPhoneKnown = THIS_PHONE !== undefined && draft.phone === THIS_PHONE.phone;
  const kind = draft.cal === "life" ? "chapters" : "dates";
  const names = splitMilestones(draft[kind]).map(({ name }) => name);
  const plain = draft.sky === "1" ? PHOTO.sky : PHOTO.plain;

  return (
    <section className="part part-design">
      <h3>
        <span className="part-number">{1}</span>
        {PANEL.design}
      </h3>
      <div className="part-body fields">
        <CalendarFields
          draft={draft}
          result={result}
          hasPhoto={photo !== undefined}
          onChange={onChange}
        />
        <LookFields draft={draft} photo={photo} onChange={onChange} />
        <div className="folds">
          {!photo && draft.cal !== "life" && (
            <Fold title={MEANING.title} value={MEANING.tracks[draft.track]}>
              <TrackFields draft={draft} isSample={!record} onChange={onChange} />
            </Fold>
          )}
          {!photo && (
            <Fold
              key={kind}
              title={MEANING[kind].title}
              value={names.filter(Boolean).join(", ") || MEANING[kind].none}
            >
              <MilestoneFields
                kind={kind}
                value={draft[kind]}
                today={today}
                error={!result.ok && result.field === kind ? result.message : undefined}
                onChange={(value) => onChange({ [kind]: value })}
              />
            </Fold>
          )}
          <Fold title={WORDING.title} value={WORDING.quotes[draft.quote]}>
            <WordsFields
              draft={draft}
              result={result}
              isQuoteShown={!shown.ok || hasRoomForQuote(shown.design)}
              onChange={onChange}
            />
          </Fold>
          <Fold title={PHOTO.title} value={photo ? PHOTO.own : plain}>
            <PhotoFields
              draft={draft}
              photo={photo}
              onChange={onChange}
              onPhotoChange={onPhotoChange}
            />
          </Fold>
          <Fold title={PANEL.phone} value={phoneName(draft.phone)} isOpen={!isPhoneKnown}>
            <PhoneFields draft={draft} result={result} onChange={onChange} />
          </Fold>
        </div>
      </div>
      {preview.ok && (
        <PhonePreview
          design={preview.design}
          today={today}
          platform={platformOf(draft.phone)}
          photo={photo}
          record={record}
          onChange={onChange}
          onPhotoChange={onPhotoChange}
        />
      )}
    </section>
  );
}
