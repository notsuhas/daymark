import { LOCK } from "../../content";
import type { IDraft } from "../../design/draft";
import { platformOf } from "../../design/phone/phones";
import type { TChange } from "../../design/use-draft";
import { Choice } from "../../ui/fields/choice";
import { Slider } from "../../ui/fields/slider";

interface ILockFields {
  draft: IDraft;
  onChange: TChange;
}

const PLACES = ["none", "top", "bottom"] as const;

/** What the phone itself puts on the lock screen, so the marks can stay clear of it. */
export function LockFields(props: ILockFields) {
  const { draft, onChange } = props;

  if (platformOf(draft.phone) === "android") return <p className="hint">{LOCK.androidHint}</p>;

  // iOS moves widgets to the bottom as soon as the clock is stretched.
  const places = draft.clock === "tall" ? PLACES.filter((place) => place !== "top") : PLACES;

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
        onChange={(clock) =>
          onChange(({ widgets }) => ({
            clock,
            widgets: clock === "tall" && widgets === "top" ? "bottom" : widgets,
          }))
        }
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
        options={places.map((value) => ({ value, label: LOCK.places[value] }))}
        onChange={(widgets) => onChange({ widgets })}
      />
      <p className="hint">{draft.clock === "small" ? LOCK.smallHint : LOCK.hint}</p>
    </>
  );
}
