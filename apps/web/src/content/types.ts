import type { TDesign } from "@daymark/core";

export type TCalendar = TDesign["cal"];
export type TPlatform = "iphone" | "android";
/** What a step can show under its text. */
export type TGuideSlot = "link" | "download" | "shortcut";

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
  /** The same result without the ready-made shortcut, for anyone who wants to build it. */
  byHand?: readonly IGuidePart[];
  troubleshooting: readonly { title: string; body: string }[];
}
