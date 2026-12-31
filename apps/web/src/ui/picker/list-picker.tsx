import {
  Combobox,
  ComboboxContent,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
} from "@ui-sdk/react/combobox";
import { useState } from "react";

import { FieldShell } from "../field-shell";
import { ChevronIcon } from "../icons";
import { centerSelected, EmptyNote, Rows, type ISearchPicker } from "./rows";

const PARTS = {
  Group: ComboboxGroup,
  GroupLabel: ComboboxGroupLabel,
  Item: ComboboxItem,
  Indicator: ComboboxItemIndicator,
};

/** The field is the search box, and the matches drop down below it. */
export function ListPicker(props: ISearchPicker) {
  const { label, hint, placeholder, emptyNote, selected, search, onChange } = props;
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const { items, isEmpty } = isOpen ? search(text) : { items: [selected], isEmpty: false };

  return (
    <FieldShell label={label} hint={hint}>
      <Combobox
        value={selected.value}
        query={isOpen ? text : selected.name}
        filter={false}
        autoHighlight="always"
        open={isOpen}
        itemToLabel={(value) => (value === selected.value ? selected.name : value)}
        onOpenChange={(next) => {
          setText("");
          setIsOpen(next);
        }}
        onQueryChange={(next, { reason }) => {
          if (reason === "input-change") setText(next);
        }}
        // An empty search isn't a wish to have no value.
        onValueChange={(next, details) => (next ? onChange(next) : details.cancel())}
      >
        <div className="ui-box ui-picker" ref={setBox}>
          <ComboboxInput
            className="ui-input"
            spellCheck={false}
            placeholder={isOpen ? placeholder : undefined}
          />
          {!isOpen && selected.detail && <span className="ui-suffix">{selected.detail}</span>}
          <ComboboxTrigger className="ui-box-button" aria-label={label}>
            <ChevronIcon />
          </ComboboxTrigger>
        </div>
        <ComboboxContent className="ui-popup ui-picker-popup" anchor={box} sideOffset={6}>
          {isEmpty && <EmptyNote>{emptyNote}</EmptyNote>}
          <ComboboxList ref={centerSelected} className="ui-picker-list" aria-label={label}>
            <Rows items={items} parts={PARTS} />
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FieldShell>
  );
}
