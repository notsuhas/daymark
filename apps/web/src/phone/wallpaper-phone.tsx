import { parseDesign, THEMES, type TDay } from "@daymark/core";
import { useEffect, useMemo, useRef } from "react";

import { TIME_ZONE } from "../design/draft";
import { isLight, paintWallpaper } from "../preview/paint";
import { PhoneFrame } from "./phone-frame";

const SCREEN = { w: 804, h: 1748 };

interface IWallpaperPhone {
  /** The parts of the design that differ from Daymark's defaults. */
  design: Record<string, string>;
  theme: (typeof THEMES)[number]["id"];
  today: TDay;
  label: string;
  /** Turns the phone in 3D, so its metal side shows. */
  isTurned?: boolean | undefined;
}

/** A phone showing a finished wallpaper, drawn live rather than from a screenshot. */
export function WallpaperPhone(props: IWallpaperPhone) {
  const { design, theme, today, label, isTurned } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(design);

  const parsed = useMemo(() => {
    const colors = THEMES.find((candidate) => candidate.id === theme);
    const choices: unknown = JSON.parse(key);

    return parseDesign({ ...colors, ...Object(choices), ...SCREEN, tz: TIME_ZONE });
  }, [key, theme]);

  useEffect(() => {
    if (canvas.current && parsed.ok)
      paintWallpaper(canvas.current, parsed.design, today, undefined);
  }, [parsed, today]);

  if (!parsed.ok) return null;

  return (
    <PhoneFrame
      platform="iphone"
      width={SCREEN.w}
      height={SCREEN.h}
      isDarkText={isLight(parsed.design.ground)}
      clock={parsed.design.clock}
      stretch={parsed.design.stretch}
      widgets={parsed.design.widgets}
      isTurned={isTurned}
    >
      <canvas ref={canvas} role="img" aria-label={label} />
    </PhoneFrame>
  );
}
