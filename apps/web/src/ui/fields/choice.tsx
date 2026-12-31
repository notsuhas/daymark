import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import type { ReactNode } from "react";

import { FieldShell } from "../field-shell";

interface IOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface IChoice<T extends string> {
  label: string;
  isLabelHidden?: boolean;
  value: T;
  options: readonly IOption<T>[];
  onChange: (value: T) => void;
  /** Fills the row with segments of equal width. */
  isWide?: boolean;
}

export function Choice<T extends string>(props: IChoice<T>) {
  const { label, isLabelHidden = false, value, options, onChange, isWide = false } = props;

  return (
    <FieldShell label={label} isLabelHidden={isLabelHidden}>
      <SegmentedControl
        className="ui-choice"
        data-wide={isWide || undefined}
        value={value}
        onValueChange={(next) => next && onChange(next)}
      >
        <SegmentedControlIndicator className="ui-choice-thumb" />
        {options.map((option) => (
          <SegmentedControlItem
            key={option.value}
            className="ui-choice-item"
            value={option.value}
            data-icon={option.icon ? true : undefined}
          >
            {option.icon}
            <span>{option.label}</span>
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </FieldShell>
  );
}
