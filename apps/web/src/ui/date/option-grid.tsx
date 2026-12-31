import { useLayoutEffect, useRef, type KeyboardEvent } from "react";

interface IOptionGrid {
  label: string;
  columns: number;
  options: readonly { value: string; label: string; isDisabled?: boolean }[];
  /** The option to start on. It doesn't have to be selected. */
  start: string;
  selected: string | undefined;
  onPick: (value: string) => void;
}

/** A grid of months or years with one tab stop. The arrow keys move through it. */
export function OptionGrid(props: IOptionGrid) {
  const { label, columns, options, start, selected, onPick } = props;
  const list = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const first = list.current?.querySelector<HTMLElement>("[data-start]");

    first?.scrollIntoView({ block: "center" });
    first?.focus({ preventScroll: true });
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps = new Map([
      ["ArrowLeft", -1],
      ["ArrowRight", 1],
      ["ArrowUp", -columns],
      ["ArrowDown", columns],
      ["PageUp", -columns * 5],
      ["PageDown", columns * 5],
      ["Home", -options.length],
      ["End", options.length],
    ]);
    const step = steps.get(event.key);

    if (step === undefined) return;

    event.preventDefault();

    const cells = [...event.currentTarget.querySelectorAll("button:not(:disabled)")];
    const from = cells.findIndex((cell) => cell === document.activeElement);
    const to = Math.min(Math.max(from + step, 0), cells.length - 1);
    const next = cells[to];

    if (next instanceof HTMLElement) next.focus();
  };

  return (
    <div
      ref={list}
      className={options.length > 12 ? "ui-options ui-options-long" : "ui-options"}
      role="listbox"
      aria-label={label}
      style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      onKeyDown={onKeyDown}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="option"
          className="ui-option"
          aria-selected={option.value === selected}
          data-start={option.value === start || undefined}
          tabIndex={option.value === start ? 0 : -1}
          disabled={option.isDisabled}
          onClick={() => onPick(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
