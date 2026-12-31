import { DEVICES } from "@daymark/core";

import { FORM } from "../../content/strings";
import { SearchPicker, type ISearchItem } from "../search-picker";

interface IPhonePicker {
  value: string;
  onChange: (id: string) => void;
}

const CUSTOM: ISearchItem = { value: "custom", name: FORM.custom, detail: "", group: "" };
const PHONES: readonly ISearchItem[] = DEVICES.map((device) => ({
  value: device.id,
  name: device.name,
  detail: `${device.width} × ${device.height}`,
  group: device.brand,
}));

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

  return { items: [...ranked, CUSTOM], isEmpty: matches.length === 0 };
}

export function PhonePicker(props: IPhonePicker) {
  const { value, onChange } = props;

  return (
    <SearchPicker
      label={FORM.phone}
      placeholder={FORM.phoneSearch}
      emptyNote={FORM.phoneEmpty}
      selected={PHONES.find((phone) => phone.value === value) ?? CUSTOM}
      search={search}
      onChange={onChange}
    />
  );
}
