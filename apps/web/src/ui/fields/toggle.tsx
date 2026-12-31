import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";

interface IToggle {
  label: string;
  hint?: string | undefined;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

export function Toggle(props: IToggle) {
  const { label, hint, isOn, onChange } = props;

  return (
    <Field className="ui-toggle">
      <div className="ui-toggle-text">
        <FieldLabel className="ui-toggle-label">{label}</FieldLabel>
        {hint && <FieldDescription className="ui-note">{hint}</FieldDescription>}
      </div>
      <Switch className="ui-switch" checked={isOn} onCheckedChange={(next) => onChange(next)}>
        <SwitchThumb className="ui-switch-thumb" />
      </Switch>
    </Field>
  );
}
