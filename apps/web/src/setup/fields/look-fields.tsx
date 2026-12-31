import { THEMES } from "@daymark/core";
import { useState } from "react";

import { LOOK } from "../../content";
import type { IDraft } from "../../design/draft";
import { themeOf } from "../../design/theme";
import type { TChange } from "../../design/use-draft";
import { colorsFrom } from "../../photo/photo-colors";
import type { IPhoto } from "../../photo/photo";
import { Choice } from "../../ui/fields/choice";
import { Toggle } from "../../ui/fields/toggle";
import { ColorFields } from "./color-fields";

interface ILookFields {
  draft: IDraft;
  photo: IPhoto | undefined;
  /** The lock screen can leave too little room for a quote. */
  isQuoteShown: boolean;
  onChange: TChange;
}

export function LookFields(props: ILookFields) {
  const { draft, photo, isQuoteShown, onChange } = props;
  const theme = themeOf(draft);
  const [isEditing, setIsEditing] = useState(!theme);

  return (
    <>
      <fieldset className="themes">
        <legend>{LOOK.theme}</legend>
        <div className="theme-options">
          {THEMES.map(({ id, ground, lived, today, ahead }) => (
            <ThemeButton
              key={id}
              name={LOOK.themes[id]}
              colors={[ground, lived, today, ahead]}
              isChosen={!isEditing && theme?.id === id}
              onClick={() => {
                setIsEditing(false);
                onChange({ ground, lived, today, ahead, ink: lived });
              }}
            />
          ))}
          {photo && (
            <ThemeButton
              name={LOOK.fromPhoto}
              colors={[draft.ground, ...Object.values(colorsFrom(photo))]}
              onClick={() => onChange(colorsFrom(photo))}
            />
          )}
          <ThemeButton
            name={LOOK.own}
            colors={[draft.ground, draft.lived, draft.today, draft.ahead]}
            isChosen={isEditing}
            onClick={() => setIsEditing(true)}
          />
        </div>
        {isEditing && <ColorFields draft={draft} onChange={onChange} />}
      </fieldset>

      <Choice
        isWide
        label={LOOK.mark}
        value={draft.mark}
        options={(["dot", "square", "stroke", "diamond"] as const).map((value) => ({
          value,
          label: LOOK.marks[value],
        }))}
        onChange={(mark) => onChange({ mark })}
      />
      <Choice
        isWide
        label={LOOK.now}
        value={draft.now}
        options={(["filled", "outline"] as const).map((value) => ({
          value,
          label: LOOK.nows[value],
        }))}
        onChange={(now) => onChange({ now })}
      />
      <div className="toggles">
        <Toggle
          label={LOOK.label}
          hint={LOOK.labelHint}
          isOn={draft.label === "1"}
          onChange={(isOn) => onChange({ label: isOn ? "1" : "0" })}
        />
        <Toggle
          label={LOOK.quote}
          hint={isQuoteShown ? LOOK.quoteHint : LOOK.quoteHidden}
          isOn={draft.quote === "1"}
          onChange={(isOn) => onChange({ quote: isOn ? "1" : "0" })}
        />
      </div>
    </>
  );
}

interface IThemeButton {
  name: string;
  colors: readonly string[];
  isChosen?: boolean;
  onClick: () => void;
}

/** Six marks on the theme's background: three past, one today and two ahead. */
function ThemeButton(props: IThemeButton) {
  const { name, colors, isChosen = false, onClick } = props;
  const [ground, lived, today, ahead] = colors;

  return (
    <button type="button" className="theme" aria-pressed={isChosen} onClick={onClick}>
      <svg viewBox="0 0 64 44" aria-hidden="true" style={{ background: `#${ground}` }}>
        {[lived, lived, lived, today, ahead, ahead].map((color, at) => (
          <circle
            key={`${at}-${color}`}
            cx={18 + (at % 3) * 14}
            cy={at < 3 ? 15 : 29}
            r="4.5"
            fill={`#${color}`}
          />
        ))}
      </svg>
      {name}
    </button>
  );
}
