import { useId, useMemo } from "react";

import { ZONE } from "../content/strings";
import { FOLLOW_PHONE, TIME_ZONE } from "../design/draft";

interface IZonePicker {
  value: string;
  onChange: (zone: string) => void;
}

function offsetOf(timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" });

  return parts.formatToParts(new Date()).find((part) => part.type === "timeZoneName")?.value ?? "";
}

/** Decides when a new day starts on the wallpaper. */
export function ZonePicker(props: IZonePicker) {
  const { value, onChange } = props;
  const id = useId();
  const zones = useMemo(
    () =>
      [...new Set([TIME_ZONE, ...Intl.supportedValuesOf("timeZone")])].sort().map((zone) => ({
        zone,
        label: `${zone.replaceAll("_", " ").replaceAll("/", ", ")} (${offsetOf(zone)})`,
      })),
    [],
  );

  return (
    <div className="field">
      <label htmlFor={id}>{ZONE.label}</label>
      <select
        id={id}
        value={value}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value={FOLLOW_PHONE}>{ZONE.follow}</option>
        {zones.map(({ zone, label }) => (
          <option key={zone} value={zone}>
            {label}
          </option>
        ))}
      </select>
      <p className="hint" id={`${id}-hint`}>
        {value === FOLLOW_PHONE ? ZONE.followHint : ZONE.hint}
      </p>
    </div>
  );
}
