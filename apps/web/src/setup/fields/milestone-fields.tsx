import {
  formatDay,
  MAX_MILESTONE_NAME,
  MAX_MILESTONES,
  milestoneName,
  splitMilestones,
  writeMilestones,
  type TDay,
} from "@daymark/core";

import { MEANING } from "../../content";
import { Button } from "../../ui/button";
import { ColorField } from "../../ui/fields/color-field";
import { DateField } from "../../ui/fields/date-field";
import { TextField } from "../../ui/fields/text-field";

const COLORS = ["4c8dff", "ffd23f", "3ddc97", "b07cff", "ff6b81", "4dd0e1", "ff9f43"];

interface IMilestoneFields {
  kind: "chapters" | "dates";
  /** As it is in the link. An entry can be unfinished while someone types. */
  value: string;
  today: TDay;
  error: string | undefined;
  onChange: (value: string) => void;
}

/** The chapters of a life, or the dates that stand out in a year. */
export function MilestoneFields(props: IMilestoneFields) {
  const { kind, value, today, error, onChange } = props;
  const words = MEANING[kind];
  const entries = splitMilestones(value);

  const change = (at: number, fields: Partial<(typeof entries)[number]>) =>
    onChange(
      writeMilestones(entries.map((entry, i) => (i === at ? { ...entry, ...fields } : entry))),
    );

  return (
    <div className="milestones">
      <p className="hint">{words.hint}</p>
      {entries.map(({ name, from, color }, at) => (
        <fieldset key={at} className="milestone">
          <legend className="ui-hidden">{name || words.name}</legend>
          <TextField
            label={words.name}
            placeholder={words.placeholder}
            maxLength={MAX_MILESTONE_NAME}
            value={name}
            onChange={(next) => change(at, { name: milestoneName(next) })}
          />
          <DateField
            label={words.from}
            value={from}
            max={kind === "chapters" ? formatDay(today) : undefined}
            onChange={(next) => change(at, { from: next })}
          />
          <ColorField
            label={MEANING.color}
            hasOpacity={false}
            value={color}
            onChange={(next) => change(at, { color: next })}
          />
          <Button
            variant="ghost"
            aria-label={words.remove}
            onClick={() => onChange(writeMilestones(entries.filter((_, i) => i !== at)))}
          >
            {MEANING.remove}
          </Button>
        </fieldset>
      ))}
      {error && <p className="error">{error}</p>}
      {entries.length < MAX_MILESTONES && (
        <Button
          variant="secondary"
          onClick={() =>
            onChange(
              writeMilestones([
                ...entries,
                { name: "", from: "", color: COLORS[entries.length] ?? "4c8dff" },
              ]),
            )
          }
        >
          {words.add}
        </Button>
      )}
    </div>
  );
}
