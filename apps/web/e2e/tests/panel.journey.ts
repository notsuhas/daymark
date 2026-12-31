import type { Page } from "@playwright/test";

import { CALENDARS, FORM, PANEL, SHOWCASE, type TCalendar } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

const setUp = (page: Page, calendar: TCalendar) =>
  page.getByRole("button", { name: `${SHOWCASE.open}: ${CALENDARS[calendar].name}` });

const WAYS_OUT: [string, (page: Page) => Promise<unknown>][] = [
  ["Escape", (page) => page.keyboard.press("Escape")],
  ["the backdrop", (page) => page.mouse.click(8, 8)],
  ["Done", (page) => page.getByRole("button", { name: PANEL.done, exact: true }).click()],
  ["Back", (page) => page.goBack()],
];

for (const [way, leave] of WAYS_OUT) {
  test(`${way} closes the panel and returns focus`, async ({ page }) => {
    const setup = new Setup(page);

    await page.goto("/");

    const homeTitle = await page.title();

    await setUp(page, "year").click();
    await setup.expectOpen("year");
    await setup.pickPlatform("iphone");
    await expect(setup.grid).toBeVisible();

    await leave(page);
    await setup.expectClosed();
    await expect(setUp(page, "year")).toBeFocused();
    await expect(page).toHaveTitle(homeTitle);
  });
}

for (const calendar of ["life", "year", "goal"] as const) {
  test(`a card opens the ${calendar} calendar from the keyboard`, async ({ page }) => {
    const setup = new Setup(page);

    await page.goto("/");
    await setUp(page, calendar).press("Enter");
    await setup.expectOpen(calendar);
    await expect(page.getByRole("heading", { name: PANEL.phoneTitle })).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(setup.panel.locator(":focus")).toHaveCount(1);
  });
}

test("an address opens its panel, and closing it leads home", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/goal?title=Ship");
  await setup.expectOpen("goal");
  await page.keyboard.press("Escape");
  await setup.expectClosed();
  await expect(setUp(page, "goal")).toBeVisible();
});

test("dragging the panel down closes it", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");

  const box = await setup.panel.boundingBox();

  if (!box) throw new Error("The panel should be visible");

  const x = box.x + box.width / 2;

  await page.mouse.move(x, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 600, { steps: 10 });
  await page.mouse.up();
  await setup.expectClosed();
});

test("Escape closes an open list before the panel", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/life?years=80");
  await setup.search(FORM.phone, "pixel");
  await expect(setup.options(FORM.phone).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(setup.options(FORM.phone)).toHaveCount(0);
  await setup.expectOpen("life");

  await page.keyboard.press("Escape");
  await setup.expectClosed();
});

test("Android and then iPhone each bring their own phone and steps", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year", "android");
  await expect(setup.panel.getByText(PANEL.lead("MacroDroid"))).toBeVisible();
  await expect(setup.picker(FORM.phone)).toHaveValue("Samsung Galaxy S26");
  await setup.expectLink({ w: "1080", h: "2340" });
  await setup.expectPng(1080, 2340);

  await page.getByRole("button", { name: PANEL.changePhone }).click();
  await setup.pickPlatform("iphone");
  await expect(setup.panel.getByText(PANEL.lead("Shortcuts"))).toBeVisible();
  await expect(setup.picker(FORM.phone)).toHaveValue("iPhone 18 Pro");
  await setup.expectLink({ w: "1206", h: "2622" });
});
