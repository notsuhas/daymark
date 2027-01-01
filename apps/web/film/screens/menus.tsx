import type { ReactNode } from "react";

import { between, ease, TAP } from "../timeline";
import { IOS } from "../words";

const ROW = 34;
const HOURS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
const MINUTES = ["58", "59", "00", "01", "02", "03", "04", "05"];

/** A small window over the editor that grows from what was tapped. */
export function Menu(props: { open: number; place: "above" | "below"; children: ReactNode }) {
  const { open, place, children } = props;

  if (open <= 0) return null;

  return (
    <div className={`menu menu-${place}`} style={{ opacity: open, scale: 0.9 + open * 0.1 }}>
      {children}
    </div>
  );
}

/** Spins from now to five in the morning. */
export function TimePicker({ time }: { time: number }) {
  const open = between(time, TAP.time, TAP.timeDone, 0.25);

  if (open <= 0) return null;

  const hour = 7 - 4 * ease(time, TAP.time + 0.8, 1.1);
  const minute = 5 - 3 * ease(time, TAP.time + 1.9, 0.9);

  return (
    <div className="menu picker" style={{ opacity: open, scale: 0.9 + open * 0.1 }}>
      <Wheel values={HOURS} at={hour} />
      <Wheel values={MINUTES} at={minute} />
      <Wheel values={IOS.halves} at={0} />
    </div>
  );
}

function Wheel({ values, at }: { values: readonly string[]; at: number }) {
  return (
    <span className="wheel">
      {values.map((value, index) => {
        const away = index - at;

        return Math.abs(away) > 2.6 ? null : (
          <span
            key={value}
            style={{
              translate: `0 ${away * ROW}px`,
              opacity: 1 - Math.min(0.75, Math.abs(away) * 0.32),
              scale: `1 ${1 - Math.abs(away) * 0.08}`,
            }}
          >
            {value}
          </span>
        );
      })}
    </span>
  );
}
