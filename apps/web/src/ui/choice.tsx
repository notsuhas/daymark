import { useId } from "react";

interface IOption<T extends string> {
  value: T;
  label: string;
}

interface IChoice<T extends string> {
  label: string;
  value: T;
  options: readonly IOption<T>[];
  onChange: (value: T) => void;
  isLarge?: boolean;
}

/** One choice out of a few, built on radio buttons so the arrow keys and screen readers work. */
export function Choice<T extends string>(props: IChoice<T>) {
  const { label, value, options, onChange, isLarge = false } = props;
  const name = useId();

  return (
    <fieldset className={isLarge ? "choice choice-large" : "choice"}>
      <legend>{label}</legend>
      <div className="choice-options">
        {options.map((option) => (
          <label key={option.value} className="choice-option">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
