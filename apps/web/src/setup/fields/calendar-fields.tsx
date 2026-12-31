import { MAX_TITLE_LENGTH, type TParsedDesign } from "@daymark/core";

import { FORM } from "../../content";
import type { IDraft } from "../../design/draft";
import { isCustom, phoneFields } from "../../design/phone/phones";
import { THIS_PHONE } from "../../design/phone/this-phone";
import type { TChange } from "../../design/use-draft";
import { Choice } from "../../ui/fields/choice";
import { DateField } from "../../ui/fields/date-field";
import { PhonePicker } from "../../ui/fields/phone-picker";
import { Slider } from "../../ui/fields/slider";
import { TextField } from "../../ui/fields/text-field";
import { ZonePicker } from "../../ui/fields/zone-picker";

interface ICalendarFields {
  draft: IDraft;
  result: TParsedDesign;
  onChange: TChange;
}

export function CalendarFields(props: ICalendarFields) {
  const { draft, result, onChange } = props;

  // Untouched fields are empty, not wrong.
  const errorFor = (field: keyof IDraft) =>
    !result.ok && result.field === field && draft[field] !== "" ? result.message : undefined;

  return (
    <>
      {draft.cal === "life" && (
        <>
          <DateField
            isBirthday
            label={FORM.born}
            min="1900-01-01"
            value={draft.born}
            error={errorFor("born")}
            onChange={(born) => onChange({ born })}
          />
          <Slider
            label={FORM.years}
            min={60}
            max={100}
            value={Number(draft.years)}
            onChange={(years) => onChange({ years: String(years) })}
          />
        </>
      )}

      {draft.cal === "year" && (
        <Choice
          isWide
          label={FORM.group}
          value={draft.group}
          options={(["whole", "months", "quarters"] as const).map((value) => ({
            value,
            label: FORM.groups[value],
          }))}
          onChange={(group) => onChange({ group })}
        />
      )}

      {draft.cal === "goal" && (
        <>
          <TextField
            label={FORM.goal}
            placeholder={FORM.goalHint}
            maxLength={MAX_TITLE_LENGTH}
            value={draft.title}
            error={errorFor("title")}
            onChange={(title) => onChange({ title })}
          />
          <div className="field-pair">
            <DateField
              label={FORM.from}
              value={draft.from}
              error={errorFor("from")}
              onChange={(from) => onChange({ from })}
            />
            <DateField
              label={FORM.to}
              value={draft.to}
              error={errorFor("to")}
              onChange={(to) => onChange({ to })}
            />
          </div>
        </>
      )}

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
      <ZonePicker value={draft.tz} onChange={(tz) => onChange({ tz })} />
    </>
  );
}
