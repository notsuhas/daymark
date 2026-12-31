import type { Locator, Page } from "@playwright/test";

import { PREVIEW } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Studio } from "../support/studio";

async function drag(page: Page, handle: Locator, by: { x: number; y: number }) {
  await handle.scrollIntoViewIfNeeded();

  const box = await handle.boundingBox();

  if (!box) throw new Error("There is nothing to drag");

  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + by.x, from.y + by.y, { steps: 8 });
  await page.mouse.up();
}

test("dragging moves the grid by the same share of the screen", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");

  const phone = await page.getByRole("img", { name: PREVIEW.label }).boundingBox();

  if (!phone) throw new Error("The preview should be visible");

  await drag(page, studio.grid, { x: phone.width * 0.1, y: phone.height * -0.05 });
  await expect.poll(async () => Number((await studio.query())["dx"])).toBeCloseTo(10, 0);
  expect(Number((await studio.query())["dy"])).toBeCloseTo(-5, 0);
  await studio.expectLink({ size: "100" });
  await studio.expectPng(1206, 2622);

  await page.getByRole("button", { name: PREVIEW.reset }).click();
  await studio.expectLink({ dx: "0", dy: "0", size: "100" });
});

test("dragging a corner resizes the grid", async ({ page }) => {
  const studio = new Studio(page);
  const size = async () => Number((await studio.query())["size"]);

  await studio.open("/year");
  await drag(page, page.getByTitle(PREVIEW.corner).last(), { x: -30, y: -40 });
  await expect.poll(size).toBeLessThan(100);
  await studio.expectLink({ dx: "0", dy: "0" });

  const smaller = await size();

  await drag(page, page.getByTitle(PREVIEW.corner).last(), { x: 20, y: 25 });
  await expect.poll(size).toBeGreaterThan(smaller);
});

test("the keyboard moves and resizes the grid", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await studio.grid.focus();

  for (const key of ["ArrowRight", "ArrowRight", "ArrowUp", "+", "+", "-"]) {
    await page.keyboard.press(key);
  }

  await studio.expectLink({ dx: "2", dy: "-1", size: "105" });

  for (const key of ["ArrowLeft", "ArrowDown", "ArrowDown"]) await page.keyboard.press(key);

  await studio.expectLink({ dx: "1", dy: "1", size: "105" });
});
