import { LOCK } from "../../content/strings";
import { platformOf, type IDraft } from "../../design/draft";
import type { TChange } from "../../design/use-draft";
import { Choice } from "../../ui/fields/choice";
import { Slider } from "../../ui/fields/slider";

interface ILockFields {
  draft: IDraft;
  onChange: TChange;
}

/** What the phone itself puts on the lock screen, so the marks can stay clear of it. */
export function LockFields(props: ILockFields) {
  const { draft, onChange } = props;

  if (platformOf(draft.phone) === "android") return <p className="hint">{LOCK.androidHint}</p>;

  return (
    <>
      <Choice
        isWide
        label={LOCK.clock}
        value={draft.clock}
        options={(["small", "regular", "tall"] as const).map((value) => ({
          value,
          label: LOCK.clocks[value],
        }))}
        onChange={(clock) => onChange({ clock })}
      />
      {draft.clock === "tall" && (
        <Slider
          label={LOCK.stretch}
          min={0}
          max={100}
          value={Number(draft.stretch)}
          format={(value) => `${value}%`}
          onChange={(stretch) => onChange({ stretch: String(stretch) })}
        />
      )}
      <Choice
        isWide
        label={LOCK.widgets}
        value={draft.widgets}
        options={(["none", "top", "bottom"] as const).map((value) => ({
          value,
          label: LOCK.places[value],
        }))}
        onChange={(widgets) => onChange({ widgets })}
      />
      <p className="hint">{draft.clock === "small" ? LOCK.smallHint : LOCK.hint}</p>
    </>
  );
}
