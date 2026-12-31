import type { TDesign } from "@daymark/core";
import type { ReactNode } from "react";

import { AndroidLock } from "./android-lock";
import { LockScreen } from "./lock-screen";
import { PhoneSide } from "./phone-side";

interface IPhoneFrame {
  platform: "iphone" | "android";
  width: number;
  height: number;
  isDarkText: boolean;
  clock?: TDesign["clock"];
  /** How far a tall clock is pulled down, from 0 to 100. */
  stretch?: number;
  widgets?: TDesign["widgets"];
  /** Turns the phone in 3D, so its metal side shows. */
  isTurned?: boolean | undefined;
  /** Leaves the clock empty for a script to fill in. */
  isPrerendered?: boolean | undefined;
  children: ReactNode;
}

const KEYS = ["action", "up", "down", "power"] as const;

/** A phone drawn in CSS: metal band, side buttons, glass edge, camera cutout and lock screen. */
export function PhoneFrame(props: IPhoneFrame) {
  const { platform, width, height, isDarkText, isTurned = false, isPrerendered, children } = props;
  const { clock = "regular", stretch = 100, widgets = "none" } = props;
  const classes = [
    `phone phone-${platform}`,
    isDarkText ? "phone-dark-text" : "",
    isTurned ? "phone-turned" : "",
  ];

  return (
    <div className={classes.filter(Boolean).join(" ")}>
      <span className="phone-shadow" />
      <div className="phone-turn">
        {isTurned && <PhoneSide />}
        {KEYS.map((key) => (
          <span key={key} className={`phone-key phone-key-${key}`} />
        ))}
        <div className="phone-body">
          <div className="phone-screen" style={{ aspectRatio: `${width} / ${height}` }}>
            {children}
            {platform === "android" ? (
              <AndroidLock ratio={height / width} />
            ) : (
              <LockScreen
                ratio={height / width}
                clock={clock}
                stretch={stretch}
                widgets={widgets}
                isPrerendered={isPrerendered}
              />
            )}
            <span className="phone-glare" />
          </div>
        </div>
      </div>
    </div>
  );
}
