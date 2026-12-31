import { DEVICES, type IDevice } from "@daymark/core";

import { CUSTOM_PHONES, phoneFields, type IDraft } from "./draft";

interface IScreen {
  width: number;
  height: number;
  /** Pixels for each of the units above. */
  density: number;
}

/** Android rounds its units, so a size can be off by a few pixels. */
const TOLERANCE = 0.003;

/**
 * Finds the phone that a browser runs on. Browsers tell the size of the screen but not the model,
 * and phones with the same size get the same wallpaper.
 */
export function phoneFrom(
  userAgent: string,
  { width, height, density }: IScreen,
): Partial<IDraft> | undefined {
  const platform = platformIn(userAgent);

  if (!platform) return undefined;

  // Some browsers swap the sides when the phone is turned.
  const w = Math.round(Math.min(width, height) * density);
  const h = Math.round(Math.max(width, height) * density);
  const isClose = (a: number, b: number) => Math.abs(a - b) <= b * TOLERANCE;
  const alike = DEVICES.filter(
    (device) =>
      device.platform === platform && isClose(w, device.width) && isClose(h, device.height),
  );
  const size = { w: String(alike[0]?.width ?? w), h: String(alike[0]?.height ?? h) };
  // Android phones of many brands share a size, so any name would mostly be wrong.
  const model = platform === "iphone" ? likeliest(alike) : undefined;

  return { ...phoneFields(model?.id ?? CUSTOM_PHONES[platform]), ...size };
}

function platformIn(userAgent: string): IDevice["platform"] | undefined {
  if (userAgent.includes("iPhone")) return "iphone";
  if (/Android.*Mobile/.test(userAgent)) return "android";

  return undefined;
}

/** The newest Pro, or else the newest. */
function likeliest(devices: readonly IDevice[]): IDevice | undefined {
  return devices.find(({ name }) => name.includes("Pro")) ?? devices[0];
}
