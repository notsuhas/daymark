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

import { FieldShell } from "./field-shell";
import { CheckIcon, ChevronIcon } from "./icons";

export interface ISearchItem {
  value: string;
  name: string;
  detail: string;
  group: string;
}

interface ISearchPicker {
  label: string;
  hint?: string | undefined;
  placeholder: string;
  /** Shown above the list when the search found nothing. */
  emptyNote: string;
  selected: ISearchItem;
  /** Matches in the order to offer them. */
  search: (text: string) => { items: readonly ISearchItem[]; isEmpty: boolean };
  onChange: (value: string) => void;
}

interface IGroup {
  key: string;
  label: string;
  items: ISearchItem[];
}

/** Puts neighbors with the same group under one heading, without changing the order. */
function groupsOf(items: readonly ISearchItem[]): IGroup[] {
  const groups: IGroup[] = [];

  for (const item of items) {
    const last = groups.at(-1);

    if (last?.label === item.group) last.items.push(item);
    else groups.push({ key: `${item.group}-${item.value}`, label: item.group, items: [item] });
  }

  return groups;
}

/** Opens a long list around the current choice instead of at its edge. */
function centerSelected(list: HTMLDivElement | null) {
  requestAnimationFrame(() => {
    const row = list?.querySelector<HTMLElement>("[data-selected]");

    if (!list || !row) return;

    const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;

    list.scrollTop += offset - (list.clientHeight - row.clientHeight) / 2;
  });
}

export function SearchPicker(props: ISearchPicker) {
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
        presentation="auto"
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
          {isEmpty && (
            <p className="ui-picker-empty" role="status">
              {emptyNote}
            </p>
          )}
          <ComboboxList ref={centerSelected} className="ui-picker-list" aria-label={label}>
            {groupsOf(items).map((group) => (
              <ComboboxGroup key={group.key} className="ui-picker-group">
                {group.label && (
                  <ComboboxGroupLabel className="ui-picker-heading">
                    {group.label}
                  </ComboboxGroupLabel>
                )}
                {group.items.map((item) => (
                  <ComboboxItem
                    key={item.value}
                    className="ui-picker-item"
                    value={item.value}
                    label={item.name}
                  >
                    <span className="ui-picker-name">{item.name}</span>
                    <ComboboxItemIndicator className="ui-picker-check">
                      <CheckIcon />
                    </ComboboxItemIndicator>
                    {item.detail && <span className="ui-picker-detail">{item.detail}</span>}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FieldShell>
  );
}
