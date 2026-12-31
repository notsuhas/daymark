import { SEARCH, ZONE } from "../../content";
import { FOLLOW_PHONE, TIME_ZONE } from "../../design/draft";
import type { ISearchItem } from "../picker/rows";
import { SearchPicker } from "../picker/search-picker";

interface IZonePicker {
  value: string;
  onChange: (zone: string) => void;
}

const FOLLOW: ISearchItem = { value: FOLLOW_PHONE, name: ZONE.follow, detail: "", group: "" };

/** Browsers still list some places under names that are out of use. */
const CURRENT_NAMES: Record<string, string> = {
  "Africa/Asmera": "Asmara",
  "America/Godthab": "Nuuk",
  "Asia/Calcutta": "Kolkata",
  "Asia/Katmandu": "Kathmandu",
  "Asia/Rangoon": "Yangon",
  "Asia/Saigon": "Ho Chi Minh City",
  "Atlantic/Faeroe": "Faroe",
  "Europe/Kiev": "Kyiv",
  "Pacific/Enderbury": "Kanton",
  "Pacific/Ponape": "Pohnpei",
  "Pacific/Truk": "Chuuk",
};

function offsetOf(timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" });

  return parts.formatToParts(new Date()).find((part) => part.type === "timeZoneName")?.value ?? "";
}

/** "America/Argentina/Buenos_Aires" becomes "Argentina, Buenos Aires" under "America". */
function itemOf(zone: string): ISearchItem {
  const [region = "", ...place] = zone.replaceAll("_", " ").split("/");
  const isPlace = place.length > 0;

  return {
    value: zone,
    name: CURRENT_NAMES[zone] ?? (isPlace ? place.join(", ") : region),
    detail: offsetOf(zone),
    group: isPlace ? region : SEARCH.otherZones,
  };
}

let zones: ISearchItem[] | undefined;

/** Working out 400 offsets takes a moment, so it waits until someone opens the list. */
function allZones(): ISearchItem[] {
  zones ??= [...new Set([TIME_ZONE, ...Intl.supportedValuesOf("timeZone")])]
    .map(itemOf)
    .sort(
      (a, b) =>
        Number(a.group === SEARCH.otherZones) - Number(b.group === SEARCH.otherZones) ||
        a.group.localeCompare(b.group) ||
        a.name.localeCompare(b.name),
    );

  return zones;
}

function search(text: string) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const isMatch = ({ value, name, detail, group }: ISearchItem) => {
    const all = `${group} ${name} ${detail} ${value}`.toLowerCase();

    return words.every((word) => all.includes(word));
  };
  const matches = allZones().filter(isMatch);

  return { items: [FOLLOW, ...matches].filter(isMatch), isEmpty: matches.length === 0 };
}

/** Decides when a new day starts on the wallpaper. */
export function ZonePicker(props: IZonePicker) {
  const { value, onChange } = props;
  const isFollowing = value === FOLLOW_PHONE;

  return (
    <SearchPicker
      label={ZONE.label}
      hint={isFollowing ? ZONE.followHint : ZONE.hint}
      placeholder={SEARCH.zone}
      emptyNote={SEARCH.zoneEmpty}
      selected={isFollowing ? FOLLOW : itemOf(value)}
      search={search}
      onChange={onChange}
    />
  );
}
