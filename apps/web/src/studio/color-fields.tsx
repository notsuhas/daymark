import { useId } from "react";

import { LOOK } from "../content/strings";
import type { IDraft } from "../design/draft";
import type { TChange } from "../design/use-draft";
import { Slider } from "../ui/field";

const ROLES = ["ground", "lived", "today", "ahead", "ink"] as const;

type TRole = (typeof ROLES)[number];

interface IColorFields {
  draft: IDraft;
  onChange: TChange;
}

function opacityOf(hex: string): number {
  return hex.length === 8 ? Math.round((Number.parseInt(hex.slice(6), 16) / 255) * 100) : 100;
}

function withOpacity(hex: string, percent: number): string {
  const solid = hex.slice(0, 6);
  const digits = Math.round((percent / 100) * 255).toString(16);

  return percent >= 100 ? solid : solid + digits.padStart(2, "0");
}

export function ColorFields(props: IColorFields) {
  const { draft, onChange } = props;

  return (
    <div className="colors">
      {ROLES.map((role) => (
        <ColorField
          key={role}
          role={role}
          value={draft[role]}
          onChange={(value) => onChange({ [role]: value })}
        />
      ))}
    </div>
  );
}

interface IColorField {
  role: TRole;
  value: string;
  onChange: (value: string) => void;
}

function ColorField(props: IColorField) {
  const { role, value, onChange } = props;
  const id = useId();
  const name = LOOK.colors[role];
  const opacity = opacityOf(value);

  return (
    <div className="color">
      <input
        id={id}
        type="color"
        value={`#${value.slice(0, 6)}`}
        onChange={(event) => onChange(withOpacity(event.target.value.slice(1), opacity))}
      />
      <label htmlFor={id}>{name}</label>
      {role !== "ground" && (
        <Slider
          label={LOOK.opacity(name)}
          min={10}
          max={100}
          value={opacity}
          onChange={(percent) => onChange(withOpacity(value, percent))}
        />
      )}
    </div>
  );
}
