import type { ComponentType, ReactNode } from "react";

import { CheckIcon } from "../icons";

export interface ISearchItem {
  value: string;
  name: string;
  detail: string;
  group: string;
}

export interface ISearchPicker {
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

interface IPart {
  className?: string;
  children?: ReactNode;
}

interface IItemPart extends IPart {
  value: string;
  label: string;
}

/** The library has a set of these for every kind of list. */
interface IRowParts {
  Group: ComponentType<IPart>;
  GroupLabel: ComponentType<IPart>;
  Item: ComponentType<IItemPart>;
  Indicator: ComponentType<IPart>;
}

interface IRows {
  items: readonly ISearchItem[];
  parts: IRowParts;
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
export function centerSelected(list: HTMLDivElement | null) {
  requestAnimationFrame(() => {
    const row = list?.querySelector<HTMLElement>("[data-selected]");

    if (!list || !row) return;

    const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;

    list.scrollTop += offset - (list.clientHeight - row.clientHeight) / 2;
  });
}

export function EmptyNote({ children }: { children: string }) {
  return (
    <p className="ui-picker-empty" role="status">
      {children}
    </p>
  );
}

export function Rows({ items, parts }: IRows) {
  const { Group, GroupLabel, Item, Indicator } = parts;

  return groupsOf(items).map((group) => (
    <Group key={group.key} className="ui-picker-group">
      {group.label && <GroupLabel className="ui-picker-heading">{group.label}</GroupLabel>}
      {group.items.map(({ value, name, detail }) => (
        <Item key={value} className="ui-picker-item" value={value} label={name}>
          <span className="ui-picker-name">{name}</span>
          <Indicator className="ui-picker-check">
            <CheckIcon />
          </Indicator>
          {detail && <span className="ui-picker-detail">{detail}</span>}
        </Item>
      ))}
    </Group>
  ));
}
