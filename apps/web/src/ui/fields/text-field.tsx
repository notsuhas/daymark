import { Input } from "@ui-sdk/react/input";
import type { HTMLAttributes, ReactNode } from "react";

import { FieldShell } from "../field-shell";

interface ITextField {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  hint?: string | undefined;
  placeholder?: string | undefined;
  maxLength?: number | undefined;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  suffix?: ReactNode;
}

export function TextField(props: ITextField) {
  const { label, value, onChange, error, hint, suffix, ...input } = props;

  return (
    <FieldShell label={label} error={error} hint={hint}>
      <div className="ui-box">
        <Input
          {...input}
          className="ui-input"
          autoComplete="off"
          value={value}
          onValueChange={(next) => onChange(next)}
        />
        {suffix && <span className="ui-suffix">{suffix}</span>}
      </div>
    </FieldShell>
  );
}
