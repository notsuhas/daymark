import { DEVICES, MAX_TITLE_LENGTH, type TParsedDesign } from "@daymark/core";

import { CALENDARS, FORM } from "../content/strings";
import { CUSTOM_PHONE, type IDraft } from "../design/draft";
import type { TChange } from "../design/use-draft";
import { Choice } from "../ui/choice";
import { Field, Slider } from "../ui/field";
import { PhonePicker } from "../ui/phone-picker";
import { ZonePicker } from "../ui/zone-picker";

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

  const pickPhone = (id: string) => {
    const phone = DEVICES.find((device) => device.id === id);

    onChange(
      phone
        ? { phone: id, w: String(phone.width), h: String(phone.height) }
        : { phone: CUSTOM_PHONE },
    );
  };

  return (
    <div className="fields">
      <Choice
        isLarge
        label={FORM.calendar}
        value={draft.cal}
        options={(["life", "year", "goal"] as const).map((value) => ({
          value,
          label: CALENDARS[value].name,
        }))}
        onChange={(cal) => onChange({ cal })}
      />

      {draft.cal === "life" && (
        <>
          <Field
            label={FORM.born}
            type="date"
            autoComplete="bday"
            min="1900-01-01"
            value={draft.born}
            error={errorFor("born")}
            onChange={(born) => onChange({ born })}
          />
          <Slider
            label={FORM.years}
            unit=""
            min={60}
            max={100}
            value={Number(draft.years)}
            onChange={(years) => onChange({ years: String(years) })}
          />
        </>
      )}

      {draft.cal === "year" && (
        <Choice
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
          <Field
            label={FORM.goal}
            placeholder={FORM.goalHint}
            maxLength={MAX_TITLE_LENGTH}
            value={draft.title}
            error={errorFor("title")}
            onChange={(title) => onChange({ title })}
          />
          <div className="field-pair">
            <Field
              label={FORM.from}
              type="date"
              value={draft.from}
              error={errorFor("from")}
              onChange={(from) => onChange({ from })}
            />
            <Field
              label={FORM.to}
              type="date"
              value={draft.to}
              error={errorFor("to")}
              onChange={(to) => onChange({ to })}
            />
          </div>
        </>
      )}

      <PhonePicker value={draft.phone} onChange={pickPhone} />
      <ZonePicker value={draft.tz} onChange={(tz) => onChange({ tz })} />

      {draft.phone === CUSTOM_PHONE && (
        <div className="field-pair">
          <Field
            label={FORM.width}
            inputMode="numeric"
            value={draft.w}
            error={errorFor("w")}
            onChange={(w) => onChange({ w })}
          />
          <Field
            label={FORM.height}
            inputMode="numeric"
            value={draft.h}
            error={errorFor("h")}
            onChange={(h) => onChange({ h })}
          />
        </div>
      )}
    </div>
  );
}
