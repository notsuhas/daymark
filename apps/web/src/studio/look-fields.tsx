import { THEMES } from "@daymark/core";
import { useState } from "react";

import { LOOK } from "../content/strings";
import type { IDraft } from "../design/draft";
import type { TChange } from "../design/use-draft";
import { themeOf } from "../design/use-theme";
import { colorsFrom } from "../photo/photo-colors";
import type { IPhoto } from "../photo/photo";
import { Choice } from "../ui/choice";
import { Toggle } from "../ui/field";
import { ColorFields } from "./color-fields";

interface ILookFields {
  draft: IDraft;
  photo: IPhoto | undefined;
  onChange: TChange;
}

export function LookFields(props: ILookFields) {
  const { draft, photo, onChange } = props;
  const theme = themeOf(draft);
  const [isEditing, setIsEditing] = useState(!theme);

  return (
    <div className="fields">
      <fieldset className="swatches">
        <legend>{LOOK.theme}</legend>
        <div className="swatch-options">
          {THEMES.map(({ id, name, ground, lived, today, ahead }) => (
            <button
              key={id}
              type="button"
              className="swatch"
              aria-pressed={theme?.id === id}
              onClick={() => onChange({ ground, lived, today, ahead, ink: lived })}
            >
              <Swatch colors={[ground, lived, today, ahead]} />
              {name}
            </button>
          ))}
          {photo && (
            <button type="button" className="swatch" onClick={() => onChange(colorsFrom(photo))}>
              <Swatch colors={[draft.ground, ...Object.values(colorsFrom(photo))]} />
              {LOOK.fromPhoto}
            </button>
          )}
        </div>
        <button
          type="button"
          className="link"
          aria-expanded={isEditing}
          onClick={() => setIsEditing(!isEditing)}
        >
          {LOOK.own}
        </button>
        {isEditing && <ColorFields draft={draft} onChange={onChange} />}
      </fieldset>

      <Choice
        label={LOOK.mark}
        value={draft.mark}
        options={(["stroke", "square", "diamond", "dot"] as const).map((value) => ({
          value,
          label: LOOK.marks[value],
        }))}
        onChange={(mark) => onChange({ mark })}
      />
      <Choice
        label={LOOK.now}
        value={draft.now}
        options={(["filled", "outline"] as const).map((value) => ({
          value,
          label: LOOK.nows[value],
        }))}
        onChange={(now) => onChange({ now })}
      />
      <Toggle
        label={LOOK.label}
        isOn={draft.label === "1"}
        onChange={(isOn) => onChange({ label: isOn ? "1" : "0" })}
      />
      <Toggle
        label={LOOK.line}
        hint={LOOK.lineHint}
        isOn={draft.line === "1"}
        onChange={(isOn) => onChange({ line: isOn ? "1" : "0" })}
      />
    </div>
  );
}

/** Three marks on the theme's ground: past, now and ahead. */
function Swatch(props: { colors: readonly string[] }) {
  const [ground, lived, today, ahead] = props.colors;

  return (
    <svg viewBox="0 0 56 40" aria-hidden="true">
      <rect width="56" height="40" rx="5" fill={`#${ground}`} />
      <rect x="14" y="12" width="6" height="16" rx="3" fill={`#${lived}`} />
      <rect x="24" y="9" width="8" height="22" rx="4" fill={`#${today}`} />
      <rect x="36" y="12" width="6" height="16" rx="3" fill={`#${ahead}`} />
    </svg>
  );
}
