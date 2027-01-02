import { MEANING } from "../../content";
import type { IDraft } from "../../design/draft";
import type { TChange } from "../../design/use-draft";
import { Choice } from "../../ui/fields/choice";
import { ColorField } from "../../ui/fields/color-field";

interface ITrackFields {
  draft: IDraft;
  /** The preview makes up some days until there are real ones. */
  isSample: boolean;
  onChange: TChange;
}

export function TrackFields(props: ITrackFields) {
  const { draft, isSample, onChange } = props;
  const { track } = draft;

  return (
    <>
      <Choice
        isWide
        label={MEANING.track}
        value={track}
        options={(["none", "wins", "distance"] as const).map((value) => ({
          value,
          label: MEANING.tracks[value],
        }))}
        onChange={(next) => onChange({ track: next })}
      />
      <p className="hint">
        {MEANING.hints[track]} {track !== "none" && isSample && MEANING.sample}
      </p>
      {track === "wins" && (
        <div className="colors">
          {(["win", "loss"] as const).map((role) => (
            <ColorField
              key={role}
              label={MEANING[role]}
              hasOpacity={false}
              value={draft[role]}
              onChange={(value) => onChange({ [role]: value })}
            />
          ))}
        </div>
      )}
      {track === "distance" && (
        <Choice
          label={MEANING.unit}
          value={draft.unit}
          options={(["km", "mi"] as const).map((value) => ({
            value,
            label: MEANING.units[value],
          }))}
          onChange={(unit) => onChange({ unit })}
        />
      )}
    </>
  );
}
