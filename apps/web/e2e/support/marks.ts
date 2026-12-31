/// <reference lib="dom" />
import { expect } from "@playwright/test";

import type { Setup } from "./setup";

interface IArea {
  top: number;
  bottom: number;
}

/** Where the preview says the marks are, as shares of the phone's screen. */
async function marksInPreview(setup: Setup): Promise<IArea> {
  const [grid, screen] = await Promise.all([setup.grid.boundingBox(), setup.screen.boundingBox()]);

  if (!grid || !screen) throw new Error("The preview should be visible");

  const top = (grid.y - screen.y) / screen.height;

  return { top, bottom: top + grid.height / screen.height };
}

/** Where the marks are in the downloaded picture. Needs a design without text. */
async function marksInPicture(setup: Setup): Promise<IArea> {
  return setup.page.evaluate(
    async (address) => {
      const image = await createImageBitmap(await (await fetch(address)).blob());
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext("2d");

      if (!context) throw new Error("This browser can't read the picture");

      context.drawImage(image, 0, 0);

      const pixels = new Uint32Array(
        context.getImageData(0, 0, image.width, image.height).data.buffer,
      );
      const first = pixels.findIndex((pixel) => pixel !== pixels[0]);
      const last = pixels.findLastIndex((pixel) => pixel !== pixels[0]);
      const shareOf = (index: number) => Math.floor(index / image.width) / image.height;

      return { top: shareOf(first), bottom: shareOf(last) };
    },
    await setup.link.inputValue(),
  );
}

/** Compares the preview to the picture a phone would get, and returns where the marks are. */
export async function expectSameMarks(setup: Setup): Promise<IArea> {
  const picture = await marksInPicture(setup);

  await expect
    .poll(async () => Math.abs((await marksInPreview(setup)).top - picture.top))
    .toBeLessThan(0.01);
  expect(Math.abs((await marksInPreview(setup)).bottom - picture.bottom)).toBeLessThan(0.01);

  return picture;
}

/** How many pixels of the preview differ from the picture a phone would get. */
export async function pixelsUnlikePicture(setup: Setup): Promise<number> {
  const link = await setup.link.inputValue();

  return setup.screen.evaluate(async (preview: HTMLCanvasElement, address) => {
    const image = await createImageBitmap(await (await fetch(address)).blob());
    const picture = new OffscreenCanvas(image.width, image.height).getContext("2d");
    const shown = preview.getContext("2d");

    if (!picture || !shown || preview.width !== image.width) return Number.POSITIVE_INFINITY;

    picture.drawImage(image, 0, 0);

    const [a, b] = [picture, shown].map(
      (context) => context.getImageData(0, 0, image.width, image.height).data,
    );

    // Blending in the browser rounds a little differently.
    return a?.filter((value, i) => Math.abs(value - (b?.[i] ?? 0)) > 3).length ?? 0;
  }, link);
}
