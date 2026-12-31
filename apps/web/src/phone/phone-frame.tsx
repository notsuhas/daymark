import { useState, type ReactNode } from "react";

import { BatteryIcon, CameraIcon, SignalIcon, TorchIcon, WifiIcon } from "./icons";

interface IPhoneFrame {
  platform: "iphone" | "android";
  width: number;
  height: number;
  isDarkText: boolean;
  children: ReactNode;
}

/** A phone drawn in CSS: metal band, side buttons, glass edge, camera cutout and lock screen. */
export function PhoneFrame(props: IPhoneFrame) {
  const { platform, width, height, isDarkText, children } = props;
  const classes = `phone phone-${platform}${isDarkText ? " phone-dark-text" : ""}`;

  return (
    <div className={classes}>
      <span className="phone-key phone-key-action" />
      <span className="phone-key phone-key-up" />
      <span className="phone-key phone-key-down" />
      <span className="phone-key phone-key-power" />
      <div className="phone-body">
        <div className="phone-screen" style={{ aspectRatio: `${width} / ${height}` }}>
          {children}
          <LockScreen />
        </div>
      </div>
    </div>
  );
}

/** What the phone itself draws over a wallpaper. */
function LockScreen() {
  const [now] = useState(() => new Date());
  const date = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const time = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  return (
    <div className="lock" aria-hidden="true">
      <span className="lock-cutout" />
      <span className="lock-status">
        <SignalIcon />
        <WifiIcon />
        <BatteryIcon />
      </span>
      <span className="lock-date">{date}</span>
      <span className="lock-time">{time.replace(/\s?[AP]M$/i, "")}</span>
      <span className="lock-shortcut lock-torch">
        <TorchIcon />
      </span>
      <span className="lock-shortcut lock-camera">
        <CameraIcon />
      </span>
      <span className="lock-bar" />
    </div>
  );
}
