import { MAX_TITLE_LENGTH, type TParsedDesign } from "@daymark/core";

import { FORM } from "../../content";
import { EARLIEST_BIRTH, type IDraft } from "../../design/draft";
import type { TChange } from "../../design/use-draft";
import { Choice } from "../../ui/fields/choice";
import { DateField } from "../../ui/fields/date-field";
import { Slider } from "../../ui/fields/slider";
import { TextField } from "../../ui/fields/text-field";

interface ICalendarFields {
  draft: IDraft;
  result: TParsedDesign;
  hasPhoto: boolean;
  onChange: TChange;
}

export function CalendarFields(props: ICalendarFields) {
  const { draft, result, hasPhoto, onChange } = props;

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
            min={EARLIEST_BIRTH}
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
        <>
          {!hasPhoto && (
            <Choice
              isWide
              label={FORM.span}
              value={draft.span}
              options={(["year", "quarter", "month", "week"] as const).map((value) => ({
                value,
                label: FORM.spans[value],
              }))}
              onChange={(span) => onChange({ span })}
            />
          )}
          {(hasPhoto || draft.span === "year") && (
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
        </>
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
    </>
  );
}
