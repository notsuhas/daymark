import type { TDesign } from "@daymark/core";

export type TCalendar = TDesign["cal"];
export type TPlatform = "iphone" | "android";
/** What sets the wallpaper each day. */
export type TMethod = "shortcuts" | "app" | "macrodroid";
/** What a step can show under its text. */
export type TGuideSlot = "link" | "download";

/** Text between double asterisks is something to look for on the phone, and is shown in bold. */
interface IGuideStep {
  text: string;
  slot?: TGuideSlot;
}

export interface IGuidePart {
  title: string;
  steps: readonly IGuideStep[];
  warning?: { title: string; text: string };
  note?: string;
}

export interface IGuide {
  app: string;
  parts: readonly IGuidePart[];
  troubleshooting: readonly { title: string; body: string }[];
}
