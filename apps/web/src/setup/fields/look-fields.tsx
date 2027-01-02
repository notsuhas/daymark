import { THEMES } from "@daymark/core";
import { useState } from "react";

import { LOOK } from "../../content";
import type { IDraft } from "../../design/draft";
import { themeOf } from "../../design/theme";
import type { TChange } from "../../design/use-draft";
import { colorsFrom } from "../../photo/photo-colors";
import type { IPhoto } from "../../photo/photo";
import { ColorField } from "../../ui/fields/color-field";

const ROLES = ["ground", "lived", "today", "ahead", "ink"] as const;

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
    <fieldset className="themes">
      <legend>{LOOK.theme}</legend>
      <div className="theme-options">
        {THEMES.map(({ id, ground, lived, today, ahead, ink }) => (
          <ThemeButton
            key={id}
            name={LOOK.themes[id]}
            colors={[ground, lived, today, ahead]}
            isChosen={!isEditing && theme?.id === id}
            onClick={() => {
              setIsEditing(false);
              onChange({ ground, lived, today, ahead, ink });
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
      {isEditing && (
        <div className="colors">
          {ROLES.map((role) => (
            <ColorField
              key={role}
              label={LOOK.colors[role]}
              hasOpacity={role !== "ground"}
              value={draft[role]}
              onChange={(value) => onChange({ [role]: value })}
            />
          ))}
        </div>
      )}
    </fieldset>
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
