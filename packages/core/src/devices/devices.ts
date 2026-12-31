import { ANDROID_PHONES } from "./android";
import { IPHONES } from "./iphone";

export interface IDevice {
  id: string;
  name: string;
  platform: "iphone" | "android";
  brand: string;
  width: number;
  height: number;
}

type TScreen = readonly [name: string, width: number, height: number];

function idOf(name: string): string {
  return name
    .toLowerCase()
    .replaceAll("+", " plus")
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
}

function devicesOf(
  platform: IDevice["platform"],
  brand: string,
  screens: readonly TScreen[],
): IDevice[] {
  return screens.map(([name, width, height]) => ({
    id: idOf(name),
    name,
    platform,
    brand,
    width,
    height,
  }));
}

export const DEVICES: readonly IDevice[] = [
  ...devicesOf("iphone", "Apple", IPHONES),
  ...Object.entries(ANDROID_PHONES).flatMap(([brand, screens]) =>
    devicesOf("android", brand, screens),
  ),
];
