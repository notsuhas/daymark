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
}

/** A phone showing a finished wallpaper, drawn live rather than from a screenshot. */
export function WallpaperPhone(props: IWallpaperPhone) {
  const { design, theme, today, label } = props;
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
    >
      <canvas ref={canvas} role="img" aria-label={label} />
    </PhoneFrame>
  );
}
