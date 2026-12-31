import { DEVICES } from "@daymark/core";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { FORM } from "../content/strings";

interface IPhoneChoice {
  id: string;
  name: string;
  detail: string;
}

interface IPhonePicker {
  value: string;
  onChange: (id: string) => void;
}

const CUSTOM: IPhoneChoice = { id: "custom", name: FORM.custom, detail: "" };
const PHONES: readonly IPhoneChoice[] = DEVICES.map((device) => ({
  id: device.id,
  name: device.name,
  detail: `${device.width} × ${device.height}`,
}));

/** Every typed word has to appear somewhere in the name, in any order. */
function search(text: string): IPhoneChoice[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const isMatch = ({ name }: IPhoneChoice) =>
    words.every((word) => name.toLowerCase().includes(word));

  const matches = PHONES.filter(isMatch);
  const typed = words.join(" ");
  const isExact = ({ name }: IPhoneChoice) => typed !== "" && name.toLowerCase().endsWith(typed);

  // "Pixel 10 Pro" should offer that phone before the Pixel 10 Pro XL.
  return [...matches.filter(isExact), ...matches.filter((phone) => !isExact(phone)), CUSTOM];
}

export function PhonePicker(props: IPhonePicker) {
  const { value, onChange } = props;
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [text, setText] = useState<string>();
  const [active, setActive] = useState(0);
  const isOpen = text !== undefined;
  const choices = useMemo(() => search(text ?? ""), [text]);
  const selected = [...PHONES, CUSTOM].find((phone) => phone.id === value) ?? CUSTOM;

  const open = () => {
    setText("");
    setActive(0);
  };

  const pick = (choice: IPhoneChoice | undefined) => {
    if (choice) onChange(choice.id);

    setText(undefined);
  };

  const moveTo = (index: number) => {
    const next = Math.min(Math.max(index, 0), choices.length - 1);

    setActive(next);
    list.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => (isOpen ? moveTo(active + 1) : open()),
      ArrowUp: () => moveTo(active - 1),
      Enter: () => (isOpen ? pick(choices[active]) : open()),
      Escape: () => setText(undefined),
    };
    const action = actions[event.key];

    if (!action) return;

    event.preventDefault();
    action();
  };

  return (
    <div className="field picker">
      <label htmlFor={id}>{FORM.phone}</label>
      <input
        id={id}
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={isOpen ? `${id}-${active}` : undefined}
        placeholder={isOpen ? FORM.phoneSearch : undefined}
        value={text ?? selected.name}
        onClick={() => !isOpen && open()}
        onBlur={() => setText(undefined)}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          setText(isOpen ? event.target.value : "");
          setActive(0);
        }}
      />
      {isOpen && (
        <div className="picker-panel">
          {choices.length === 1 && <p>{FORM.phoneEmpty}</p>}
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label={FORM.phone}>
            {choices.map((choice, index) => (
              <li
                key={choice.id}
                id={`${id}-${index}`}
                role="option"
                aria-selected={choice.id === value}
                data-active={index === active || undefined}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => pick(choice)}
              >
                {choice.name}
                <small>{choice.detail}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
