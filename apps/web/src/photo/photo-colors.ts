import type { IDraft } from "../design/draft";
import type { IPhoto } from "./photo";

const SAMPLE = 40;

type TRgb = [red: number, green: number, blue: number];

/** Picks mark colors that belong to the photo: its average tint and its most vivid color. */
export function colorsFrom(photo: IPhoto): Pick<IDraft, "lived" | "today" | "ahead" | "ink"> {
  const canvas = new OffscreenCanvas(SAMPLE, SAMPLE);
  const context = canvas.getContext("2d");

  context?.drawImage(photo.image, 0, 0, SAMPLE, SAMPLE);

  const data = context?.getImageData(0, 0, SAMPLE, SAMPLE).data ?? new Uint8ClampedArray();
  const total: TRgb = [0, 0, 0];
  let vivid: TRgb = [255, 197, 61];
  let mostVivid = 40;

  for (let i = 0; i < data.length; i += 4) {
    const color: TRgb = [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0];
    const vividness = Math.max(...color) - Math.min(...color);

    color.forEach((channel, at) => (total[at] = (total[at] ?? 0) + channel));

    if (vividness > mostVivid) {
      mostVivid = vividness;
      vivid = color;
    }
  }

  const average = total.map((sum) => sum / (SAMPLE * SAMPLE));
  const lived = hexOf(average.map((channel) => 255 - (255 - channel) * 0.18));
  const strongest = Math.max(...vivid);

  return {
    lived,
    ink: lived,
    today: hexOf(vivid.map((channel) => (channel / strongest) * 255)),
    ahead: `${lived}4d`,
  };
}

function hexOf(color: readonly number[]): string {
  return color.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("");
}
