import type { TDay, TDesign } from "@daymark/core";

import { isLight } from "../preview/paint";
import { PhoneFrame } from "./phone-frame";

interface IWallpaperPhone {
  design: TDesign;
  /** The day the dates in the design were chosen for. */
  day: TDay;
  label: string;
  /** Turns the phone in 3D, so its metal side shows. */
  isTurned?: boolean | undefined;
}

/** A phone on the front page. `home/live.ts` draws today's wallpaper in it and sets its clock. */
export function WallpaperPhone(props: IWallpaperPhone) {
  const { design, day, label, isTurned } = props;

  return (
    <PhoneFrame
      isPrerendered
      platform="iphone"
      width={design.w}
      height={design.h}
      isDarkText={isLight(design.ground)}
      clock={design.clock}
      stretch={design.stretch}
      widgets={design.widgets}
      isTurned={isTurned}
    >
      <canvas
        role="img"
        aria-label={label}
        style={{ background: `#${design.ground}` }}
        data-day={day}
        data-design={JSON.stringify(design)}
      />
    </PhoneFrame>
  );
}
