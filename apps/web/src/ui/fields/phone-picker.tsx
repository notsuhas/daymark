import { DEVICES } from "@daymark/core";

import { FORM } from "../../content";
import { CUSTOM_PHONES } from "../../design/phone/phones";
import type { ISearchItem } from "../picker/rows";
import { SearchPicker } from "../picker/search-picker";

interface IPhonePicker {
  value: string;
  /** Whether it was picked from the size of the screen. */
  isFound: boolean;
  onChange: (id: string) => void;
}

const PHONES: readonly ISearchItem[] = DEVICES.map((device) => ({
  value: device.id,
  name: device.name,
  detail: `${device.width} × ${device.height}`,
  group: device.brand,
}));

const [IPHONE, ANDROID] = [customItem("iphone"), customItem("android")];

function customItem(platform: "iphone" | "android"): ISearchItem {
  return {
    value: CUSTOM_PHONES[platform],
    name: FORM.custom[platform],
    detail: "",
    group: FORM.customGroup,
  };
}

/** Every typed word has to appear somewhere in the name, in any order. */
function search(text: string) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const isMatch = ({ name }: ISearchItem) =>
    words.every((word) => name.toLowerCase().includes(word));

  const matches = PHONES.filter(isMatch);
  const typed = words.join(" ");
  const isExact = ({ name }: ISearchItem) => typed !== "" && name.toLowerCase().endsWith(typed);

  // "Pixel 10 Pro" should offer that phone before the Pixel 10 Pro XL.
  const ranked = [...matches.filter(isExact), ...matches.filter((phone) => !isExact(phone))];

  return { items: [...ranked, IPHONE, ANDROID], isEmpty: matches.length === 0 };
}

export function phoneName(id: string): string {
  return ([...PHONES, IPHONE].find(({ value }) => value === id) ?? ANDROID).name;
}

export function PhonePicker(props: IPhonePicker) {
  const { value, isFound, onChange } = props;

  const selected = [...PHONES, IPHONE].find((phone) => phone.value === value);

  return (
    <SearchPicker
      label={FORM.phone}
      hint={isFound ? FORM.phoneFound : undefined}
      placeholder={FORM.phoneSearch}
      emptyNote={FORM.phoneEmpty}
      selected={selected ?? ANDROID}
      search={search}
      onChange={onChange}
    />
  );
}
