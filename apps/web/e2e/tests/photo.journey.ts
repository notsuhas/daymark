/// <reference lib="dom" />
import type { Page } from "@playwright/test";

import { LINK, LOOK, PHOTO } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Studio } from "../support/studio";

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

async function addPhoto(page: Page, buffer: Buffer, mimeType: string) {
  const chooser = page.waitForEvent("filechooser");

  await page.getByText(PHOTO.add, { exact: true }).click();
  await (await chooser).setFiles({ name: "photo.jpg", mimeType, buffer });
}

// The Worker allows five uploads a minute, so one journey covers the whole life of a photo.
test("a photo becomes a wallpaper that can be deleted", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await addPhoto(page, await drawPhoto(page), "image/jpeg");
  await expect(page.getByText(PHOTO.change, { exact: true })).toBeVisible();
  await expect(page.getByText(LINK.readyPhoto)).toBeVisible();

  await page.getByRole("button", { name: LINK.create, exact: true }).click();
  await expect(studio.link).toHaveValue(/\/p\/[0-9a-f]{32}\.png$/);
  await studio.expectPng(1206, 2622);

  const link = await studio.link.inputValue();

  await studio.choose(LOOK.mark, LOOK.marks.dot);
  await expect(page.getByText(LINK.stale)).toBeVisible();

  await page.getByRole("button", { name: LINK.remove }).click();
  await expect(page.getByText(LINK.removed)).toBeVisible();
  expect((await page.request.get(link)).status()).toBe(404);
});

test("a file that isn't a photo is explained", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await addPhoto(page, Buffer.from("not a photo"), "image/jpeg");
  await expect(page.getByText(PHOTO.unreadable)).toBeVisible();
  await studio.expectLink({ cal: "year" });
});
