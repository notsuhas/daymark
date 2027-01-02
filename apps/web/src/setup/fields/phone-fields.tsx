import type { TParsedDesign } from "@daymark/core";

import { FORM } from "../../content";
import type { IDraft } from "../../design/draft";
import { isCustom, phoneFields } from "../../design/phone/phones";
import { THIS_PHONE } from "../../design/phone/this-phone";
import type { TChange } from "../../design/use-draft";
import { PhonePicker } from "../../ui/fields/phone-picker";
import { TextField } from "../../ui/fields/text-field";
import { ZonePicker } from "../../ui/fields/zone-picker";
import { LockFields } from "./lock-fields";

interface IPhoneFields {
  draft: IDraft;
  result: TParsedDesign;
  onChange: TChange;
}

/** What the wallpaper has to fit: the screen, its clock and widgets, and where its day begins. */
export function PhoneFields(props: IPhoneFields) {
  const { draft, result, onChange } = props;
  const errorFor = (field: "w" | "h") =>
    !result.ok && result.field === field && draft[field] !== "" ? result.message : undefined;

  return (
    <>
      <PhonePicker
        isFound={draft.phone === THIS_PHONE?.phone}
        value={draft.phone}
        onChange={(phone) => onChange(phoneFields(phone))}
      />
      {isCustom(draft.phone) && (
        <div className="field-pair">
          <TextField
            label={FORM.width}
            inputMode="numeric"
            value={draft.w}
            error={errorFor("w")}
            onChange={(w) => onChange({ w })}
          />
          <TextField
            label={FORM.height}
            inputMode="numeric"
            value={draft.h}
            error={errorFor("h")}
            onChange={(h) => onChange({ h })}
          />
        </div>
      )}
      <LockFields draft={draft} onChange={onChange} />
      <ZonePicker value={draft.tz} onChange={(tz) => onChange({ tz })} />
    </>
  );
}
