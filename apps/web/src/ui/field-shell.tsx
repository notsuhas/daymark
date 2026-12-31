import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field";
import type { ReactNode } from "react";

interface IFieldShell {
  label: string;
  isLabelHidden?: boolean;
  error?: string | undefined;
  hint?: string | undefined;
  children: ReactNode;
}

/** The label above a control and the note below it. An error takes the hint's place. */
export function FieldShell(props: IFieldShell) {
  const { label, isLabelHidden = false, error, hint, children } = props;

  return (
    <Field className="ui-field" invalid={Boolean(error)}>
      <FieldLabel className={isLabelHidden ? "ui-hidden" : "ui-label"}>{label}</FieldLabel>
      {children}
      {hint && !error && <FieldDescription className="ui-note">{hint}</FieldDescription>}
      {error && (
        <FieldError className="ui-note ui-note-error" match>
          {error}
        </FieldError>
      )}
    </Field>
  );
}
