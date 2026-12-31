import { LOOK } from "../../content/strings";
import type { IDraft } from "../../design/draft";
import type { TChange } from "../../design/use-draft";
import { ColorField } from "../../ui/fields/color-field";

const ROLES = ["ground", "lived", "today", "ahead", "ink"] as const;

interface IColorFields {
  draft: IDraft;
  onChange: TChange;
}

export function ColorFields(props: IColorFields) {
  const { draft, onChange } = props;

  return (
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
  );
}
