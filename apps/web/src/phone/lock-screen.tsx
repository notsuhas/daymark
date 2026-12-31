import { lockScreenOf, type TDesign } from "@daymark/core";
import { useState } from "react";

import { Clock } from "./clock/clock";
import { CameraIcon, StatusIcons, TorchIcon } from "./icons";
import { Widgets } from "./widgets";

/** The drawing is in points on a screen this wide, like the iPhone 17 it was measured on. */
const WIDTH = 402;

interface ILockScreen extends Pick<TDesign, "clock" | "stretch" | "widgets"> {
  platform: "iphone" | "android";
  /** The screen's height divided by its width. */
  ratio: number;
  /** Leaves the clock empty for a script to fill in, because this page is drawn ahead of time. */
  isPrerendered?: boolean | undefined;
}

/** What the phone itself draws over a wallpaper, in the places the wallpaper leaves free. */
export function LockScreen(props: ILockScreen) {
  const { platform, ratio, clock, stretch, isPrerendered = false } = props;
  const [now] = useState(() => (isPrerendered ? undefined : new Date()));
  const lock = lockScreenOf(props);
  const height = WIDTH * ratio;

  return (
    <div className="lock" aria-hidden="true">
      <svg viewBox={`0 0 ${WIDTH} ${height}`} fill="currentColor">
        <g transform="translate(288.5 26.2)">
          <StatusIcons />
        </g>
        {platform === "iphone" ? (
          <>
            <rect x={304} y={47} width={47.5} height={2.2} rx={1.1} opacity={0.4} />
            <rect x={138.4} y={14} width={125.2} height={36.7} rx={18.35} fill="#000" />
            <circle className="lock-lens" cx={245} cy={32.35} r={5.5} />
          </>
        ) : (
          <circle cx={WIDTH / 2} cy={32} r={11} fill="#000" />
        )}
        <Clock
          now={now}
          clock={clock}
          stretch={stretch}
          top={lock.clock.top * height}
          bottom={lock.clock.bottom * height}
          center={WIDTH / 2}
        />
        {now && lock.widgets && (
          <Widgets
            now={now}
            top={lock.widgets.top * height}
            height={(lock.widgets.bottom - lock.widgets.top) * height}
            width={WIDTH}
          />
        )}
        <rect x={129} y={height - 13} width={144} height={5} rx={2.5} />
      </svg>
      <span className="lock-shortcut lock-torch">
        <TorchIcon />
      </span>
      <span className="lock-shortcut lock-camera">
        <CameraIcon />
      </span>
    </div>
  );
}
