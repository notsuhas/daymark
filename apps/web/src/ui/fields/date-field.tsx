import { DateInput, DateInputSegment, type DateInputState } from "@ui-sdk/react/date-input";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { useState } from "react";

import { DATE } from "../../content/controls";
import { DatePanel } from "../date/date-panel";
import { fullYear, LOCALE, problemWith, rangeOf } from "../date/range";
import { FieldShell } from "../field-shell";
import { CalendarIcon } from "../icons";

const PLACEHOLDERS = new Map<string, string>(Object.entries(DATE.parts));

interface IDateField {
  label: string;
  /** "YYYY-MM-DD", or "" when there is no whole date. */
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  hint?: string | undefined;
  min?: string | undefined;
  max?: string | undefined;
  isBirthday?: boolean;
}

/** The visitor's language sets the order, and the placeholders show it. */
function Segments(props: Pick<DateInputState, "segments">) {
  return props.segments.map((segment) =>
    segment.editable ? (
      <DateInputSegment
        key={segment.key}
        segment={segment}
        render={(input) => <input {...input} placeholder={PLACEHOLDERS.get(segment.type)} />}
      />
    ) : (
      <DateInputSegment key={segment.key} segment={segment} />
    ),
  );
}

export function DateField(props: IDateField) {
  const { label, value, onChange, error, hint, min, max, isBirthday = false } = props;
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [unfinished, setUnfinished] = useState<string | null>(null);
  const bounds = { min, max, isBirthday };

  const change = (typed: string | null) => {
    const next = typed && fullYear(typed, bounds);
    // A year cut short, like 199, still reads as a date: 0199.
    const isWhole = next !== null && !next.startsWith("0");

    setUnfinished(isWhole ? null : next);

    if ((isWhole ? next : "") !== value) onChange(isWhole ? next : "");
  };

  return (
    <FieldShell
      label={label}
      error={error ?? problemWith(value || (unfinished ?? ""), bounds)}
      hint={hint}
    >
      <div className="ui-box" ref={setBox}>
        <DateInput
          className="ui-date"
          locale={LOCALE}
          value={value || unfinished}
          onValueChange={(next) => change(next)}
        >
          {({ segments }) => <Segments segments={segments} />}
        </DateInput>
        <Popover open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
          <PopoverTrigger className="ui-box-button" aria-label={DATE.open(label)}>
            <CalendarIcon />
          </PopoverTrigger>
          <PopoverContent
            className="ui-popup ui-date-popup"
            aria-label={label}
            anchor={box}
            align="start"
            sideOffset={6}
            collisionPadding={8}
            initialFocus="[data-start], .ui-day[tabindex='0']"
          >
            <DatePanel
              value={value}
              range={rangeOf(bounds)}
              isBirthday={isBirthday}
              onPick={(date) => {
                change(date);
                setIsOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
    </FieldShell>
  );
}
