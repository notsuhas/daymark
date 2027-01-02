/// <reference lib="dom" />
import type { Page } from "@playwright/test";

import { LINK, PHOTO, PREVIEW, WORDING } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

async function drawPhoto(page: Page): Promise<Buffer> {
  const encoded = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = 1600;
    canvas.height = 1200;

    if (!context) return "";

    const sky = context.createLinearGradient(0, 0, 1600, 1200);

    sky.addColorStop(0, "#1b3a5c");
    sky.addColorStop(1, "#e07a3f");
    context.fillStyle = sky;
    context.fillRect(0, 0, 1600, 1200);

    return canvas.toDataURL("image/jpeg").split(",")[1] ?? "";
  });

  return Buffer.from(encoded, "base64");
}

async function addPhoto(page: Page, buffer: Buffer) {
  const chooser = page.waitForEvent("filechooser");

  await page.getByRole("button", { name: PHOTO.add }).click();
  await (await chooser).setFiles({ name: "photo.jpg", mimeType: "image/jpeg", buffer });
}

// The Worker allows five uploads a minute, so one journey covers the whole life of a photo.
test("a photo becomes a wallpaper that can be deleted", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await addPhoto(page, await drawPhoto(page));
  await expect(page.getByRole("button", { name: PHOTO.change })).toBeVisible();
  await expect(page.getByText(LINK.photo)).toBeVisible();

  await setup.choose(PREVIEW.moveLabel, PREVIEW.movePhoto);
  await page.getByRole("button", { name: PREVIEW.photo }).press("ArrowRight");
  await setup.expectOpen("year");

  await page.getByRole("button", { name: LINK.create, exact: true }).click();
  await expect(setup.link).toHaveValue(/\/p\/[0-9a-f]{32}\.png$/);
  await setup.expectPng(1206, 2622);

  const link = await setup.link.inputValue();

  await setup.choose(WORDING.quote, WORDING.quotes["1"]);
  await expect(page.getByText(LINK.stale)).toBeVisible();

  await page.getByRole("button", { name: LINK.removeOne(1) }).click();
  await expect(page.getByText(LINK.removed)).toBeVisible();
  expect((await page.request.get(link)).status()).toBe(404);

  await page.getByRole("button", { name: PHOTO.plain }).click();
  await setup.expectLink({ cal: "year", quote: "1" });
});

test("a file that isn't a photo is explained", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await addPhoto(page, Buffer.from("not a photo"));
  await expect(page.getByText(PHOTO.unreadable)).toBeVisible();
  await setup.expectLink({ cal: "year" });
});
