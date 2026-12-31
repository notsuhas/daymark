import type { Page } from "@playwright/test";

import { THEMES } from "../../../../packages/core/src/colors/themes";
import { COLOR } from "../../src/content/controls";
import { LOOK } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

function themeAt(index: number) {
  const theme = THEMES[index];

  if (!theme) throw new Error("There should be more themes");

  return theme;
}

async function openColor(page: Page, name: string) {
  const popover = page.getByRole("dialog", { name, exact: true });

  await page.getByRole("button", { name: LOOK.own, exact: true }).click();
  await page.getByRole("group", { name, exact: true }).getByRole("button").click();
  await expect(popover).toBeVisible();

  return popover;
}

test("a theme sets every color", async ({ page }) => {
  const setup = new Setup(page);
  const { name, ground, lived, today, ahead } = themeAt(1);
  const button = page.getByRole("button", { name, exact: true });

  await setup.open("/year");
  await setup.expectLink({ ground: themeAt(0).ground });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await setup.expectLink({ ground, lived, today, ahead, ink: lived });
  await setup.expectPng(1206, 2622);
});

test("marks, outline, count and daily line change the link", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await setup.expectLink({ mark: "dot", now: "filled", label: "1", line: "0" });

  for (const mark of ["square", "stroke", "diamond"] as const) {
    await setup.choose(LOOK.mark, LOOK.marks[mark]);
    await setup.expectLink({ mark });
  }

  await setup.choose(LOOK.now, LOOK.nows.outline);
  await page.getByRole("switch", { name: LOOK.label }).click();
  await page.getByRole("switch", { name: LOOK.line }).click();
  await setup.expectLink({ mark: "diamond", now: "outline", label: "0", line: "1" });
  await setup.expectPng(1206, 2622);
});

test("a hex code changes one color and keeps its opacity", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");

  const popover = await openColor(page, LOOK.colors.ahead);
  const hex = popover.getByRole("textbox", { name: COLOR.hex });

  await hex.fill("#ff000080");
  await hex.press("Enter");
  await setup.expectLink({ ahead: "ff000080", lived: themeAt(0).lived });
  await setup.expectPng(1206, 2622);

  await popover.getByRole("slider", { name: COLOR.opacity }).focus();
  await page.keyboard.press("End");
  await setup.expectLink({ ahead: "ff0000" });
  await page.keyboard.press("Home");
  await setup.expectLink({ ahead: "ff00001a" });

  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();
  await setup.expectOpen("year");
});

test("the color picker works by dragging", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");

  const before = (await setup.query())["today"];
  const popover = await openColor(page, LOOK.colors.today);
  const thumb = await popover.getByRole("slider", { name: COLOR.hue }).boundingBox();

  if (!thumb) throw new Error("The hue slider should be visible");

  const y = thumb.y + thumb.height / 2;

  await page.mouse.move(thumb.x + thumb.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(thumb.x + 100, y, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => (await setup.query())["today"]).not.toBe(before);
  expect((await setup.query())["today"]).toMatch(/^[0-9a-f]{6}$/);
  await setup.expectOpen("year");
});
