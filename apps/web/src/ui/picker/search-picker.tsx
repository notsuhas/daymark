import { useSyncExternalStore } from "react";

import { ListPicker } from "./list-picker";
import type { ISearchPicker } from "./rows";
import { SheetPicker } from "./sheet-picker";

const phone = matchMedia("(max-width: 640px) and (pointer: coarse)");

function onPhoneChange(update: () => void) {
  phone.addEventListener("change", update);

  return () => phone.removeEventListener("change", update);
}

/** A long list with a search field: a sheet on a phone, a dropdown everywhere else. */
export function SearchPicker(props: ISearchPicker) {
  const isPhone = useSyncExternalStore(onPhoneChange, () => phone.matches);

  return isPhone ? <SheetPicker {...props} /> : <ListPicker {...props} />;
}
