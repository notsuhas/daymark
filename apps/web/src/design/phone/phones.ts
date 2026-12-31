import { DEVICES, type IDevice } from "@daymark/core";

import type { IDraft } from "../draft";

type TPlatform = IDevice["platform"];

/** Phones that aren't in the list, where the size is typed in. */
export const CUSTOM_PHONES = { iphone: "custom-iphone", android: "custom" } as const;

export function platformOf(phone: string): TPlatform {
  if (phone === CUSTOM_PHONES.iphone) return "iphone";

  return DEVICES.find((device) => device.id === phone)?.platform ?? "android";
}

export function isCustom(phone: string): boolean {
  return Object.values<string>(CUSTOM_PHONES).includes(phone);
}

/** Switches the design to a phone. Only iPhones have the clock and widget settings. */
export function phoneFields(phone: string): Partial<IDraft> {
  const device = DEVICES.find(({ id }) => id === phone);
  const size = device && { w: String(device.width), h: String(device.height) };
  const lock = { clock: "regular", widgets: "none" } as const;

  return { phone, ...size, ...(platformOf(phone) === "android" && lock) };
}

/** The newest iPhone Pro among phones that share a size, or else the newest iPhone. */
export function iphoneAmong(devices: readonly IDevice[]): IDevice | undefined {
  const iphones = devices.filter(({ platform }) => platform === "iphone");

  return iphones.find(({ name }) => name.includes("Pro")) ?? iphones[0];
}

/**
 * Finds the phone for a link, which only has a size. Android phones of many brands share one, so
 * those aren't named. Links with a clock or widgets are always for an iPhone.
 */
export function phoneOfSize(w: string, h: string, hasLock: boolean): string {
  const alike = DEVICES.filter(({ width, height }) => String(width) === w && String(height) === h);
  const isShared = alike.some(({ platform }) => platform === "android");
  const iphone = isShared && !hasLock ? undefined : iphoneAmong(alike);

  return iphone?.id ?? CUSTOM_PHONES[hasLock ? "iphone" : "android"];
}
