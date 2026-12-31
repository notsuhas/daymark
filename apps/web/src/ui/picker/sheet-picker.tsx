import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
} from "@ui-sdk/react/listbox";
import { useCallback, useRef, useState } from "react";

import { FieldShell } from "../field-shell";
import { ChevronIcon } from "../icons";
import { Panel } from "../panel";
import { centerSelected, EmptyNote, Rows, type ISearchPicker } from "./rows";

const PARTS = {
  Group: ListboxGroup,
  GroupLabel: ListboxGroupLabel,
  Item: ListboxItem,
  Indicator: ListboxItemIndicator,
};

/**
 * The list in a sheet of its own. The library's combobox has a sheet too, but it holds the list
 * still until the sheet is all the way up, and Safari's shrinking toolbar can keep it from getting there.
 */
export function SheetPicker(props: ISearchPicker) {
  const { label, hint, selected } = props;
  const [isOpen, setIsOpen] = useState(false);

  return (
    <FieldShell label={label} hint={hint}>
      <button
        type="button"
        className="ui-box ui-picker-button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`${label}: ${selected.name}`}
        onClick={() => setIsOpen(true)}
      >
        <span className="ui-picker-name">{selected.name}</span>
        {selected.detail && <span className="ui-picker-detail">{selected.detail}</span>}
        <ChevronIcon />
      </button>
      <PickerSheet {...props} isOpen={isOpen} onOpenChange={setIsOpen} />
    </FieldShell>
  );
}

interface IPickerSheet extends ISearchPicker {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

function PickerSheet(props: IPickerSheet) {
  const { label, placeholder, emptyNote, selected, search, onChange, isOpen, onOpenChange } = props;
  const [text, setText] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const setList = useCallback((element: HTMLDivElement | null) => {
    list.current = element;
    centerSelected(element);
  }, []);
  const { items, isEmpty } = isOpen ? search(text) : { items: [selected], isEmpty: false };

  const searchField = (
    <input
      className="ui-picker-search"
      type="search"
      enterKeyHint="search"
      autoComplete="off"
      spellCheck={false}
      aria-label={placeholder}
      placeholder={placeholder}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        list.current?.scrollTo({ top: 0 });
      }}
    />
  );

  return (
    <Panel
      isOpen={isOpen}
      onOpenChange={(next) => {
        setText("");
        onOpenChange(next);
      }}
      label={label}
      header={searchField}
      size="list"
      scrollRef={setList}
    >
      {isEmpty && <EmptyNote>{emptyNote}</EmptyNote>}
      <Listbox
        className="ui-picker-rows"
        aria-label={label}
        value={selected.value}
        onValueChange={(next) => next && onChange(next)}
        onClick={(event) => {
          // Choosing the same phone again closes the sheet too.
          if (event.target instanceof Element && event.target.closest("[role=option]"))
            onOpenChange(false);
        }}
      >
        <Rows items={items} parts={PARTS} />
      </Listbox>
    </Panel>
  );
}
