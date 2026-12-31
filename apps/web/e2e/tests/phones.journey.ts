import { devices } from "@playwright/test";

import { FORM, LOCK, PANEL, ZONE } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

test("a phone is found by typing and picked with the keyboard", async ({ page }) => {
  const setup = new Setup(page);
  const phone = setup.picker(FORM.phone);
  const options = setup.options(FORM.phone);

  await setup.open("/year");
  await setup.search(FORM.phone, "s26 galaxy");
  await expect(options.filter({ hasNotText: "S26" })).toHaveText([
    FORM.custom.iphone,
    FORM.custom.android,
  ]);

  const names = await options.allInnerTexts();
  const ultra = names.findIndex((name) => name.startsWith("Samsung Galaxy S26 Ultra"));

  expect(ultra).toBeGreaterThan(0);

  // The first match is already highlighted.
  for (let step = 0; step < ultra; step++) await phone.press("ArrowDown");

  await phone.press("Enter");
  await expect(options).toHaveCount(0);
  await expect(phone).toHaveValue("Samsung Galaxy S26 Ultra");
  await setup.expectLink({ w: "1440", h: "3120" });
  await setup.expectPng(1440, 3120);
});

test("Escape keeps the phone that was chosen", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await setup.search(FORM.phone, "pixel");
  await page.keyboard.press("Escape");
  await expect(setup.picker(FORM.phone)).toHaveValue("iPhone 18 Pro");
  await setup.expectLink({ w: "1206", h: "2622" });
});

test("a phone that isn't listed gets its own screen size", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await setup.search(FORM.phone, "nokia 3310");
  await expect(page.getByText(FORM.phoneEmpty)).toBeVisible();
  await setup.options(FORM.phone).filter({ hasText: FORM.custom.android }).click();

  await setup.field(FORM.width).fill("1000");
  await setup.field(FORM.height).fill("2100");
  await setup.expectLink({ w: "1000", h: "2100" });
  await setup.expectPng(1000, 2100);

  await setup.field(FORM.height).fill("900");
  await expect(setup.field(FORM.height)).toHaveAttribute("aria-invalid", "true");
  await expect(setup.link).toBeHidden();
  await expect(setup.grid, "the preview stays while the size is wrong").toBeVisible();
});

test("clock settings don't outlive the iPhone they were for", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year?clock=tall&widgets=bottom");
  await setup.expectLink({ clock: "tall", widgets: "bottom" });
  await setup.search(FORM.phone, "pixel");
  await setup.options(FORM.phone).first().click();
  await expect(setup.panel.getByText(LOCK.androidHint)).toBeVisible();
  await setup.expectLink({ clock: "regular", widgets: "none" });
});

test("a chosen time zone goes into the link", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await setup.expectLink({ tz: "Europe/Lisbon" });
  await setup.search(ZONE.label, "auckland");
  await setup.picker(ZONE.label).press("Enter");
  await setup.expectLink({ tz: "Pacific/Auckland" });
  await setup.expectPng(1206, 2622);

  await setup.search(ZONE.label, "wherever");
  await setup.options(ZONE.label).filter({ hasText: ZONE.follow }).click();
  await expect.poll(() => setup.query()).not.toHaveProperty("tz");
});

test.describe("on an iPhone 15 Pro Max", () => {
  const { userAgent, viewport, deviceScaleFactor } = devices["iPhone 15 Pro Max"];

  const screen = { width: 430, height: 932 };

  test.use({ userAgent, viewport, screen, deviceScaleFactor, isMobile: true, hasTouch: true });

  test("the phone is already chosen, and another choice survives a refresh", async ({ page }) => {
    const setup = new Setup(page);
    const picked = (name: string) =>
      setup.panel.getByRole("button", { name: new RegExp(`^${FORM.phone}: ${name}`) });

    await page.goto("/year");

    const suggested = setup.panel.getByRole("button", { name: PANEL.continueWith("iPhone") });

    await expect(setup.panel.locator("[aria-current=true]")).toContainText("iPhone");
    // The address is saved a moment later, and must not answer the question by itself.
    await page.waitForTimeout(500);
    await page.reload();
    await suggested.tap();
    await setup.expectReady();
    await expect(picked("iPhone 15 Pro Max")).toBeVisible();
    await expect(page.getByText(FORM.phoneFound)).toBeVisible();
    await setup.expectLink({ w: "1290", h: "2796" });

    await setup.openSheet(FORM.phone);
    await page.getByRole("searchbox", { name: FORM.phoneSearch }).fill("iphone 18 pro");
    await setup.options(FORM.phone).first().tap();
    await expect(page).toHaveURL(/phone=iphone-18-pro/);
    await page.reload();
    await expect(picked("iPhone 18 Pro")).toBeVisible();
    await setup.expectLink({ w: "1206", h: "2622" });
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("the list opens at the current phone and a swipe scrolls it", async ({ page }) => {
    const setup = new Setup(page);

    await setup.open("/year?phone=samsung-galaxy-s26&w=1080&h=2340");
    await setup.openSheet(FORM.phone);

    const sheet = page.getByRole("dialog", { name: FORM.phone, exact: true });
    const current = setup.options(FORM.phone).filter({ hasText: /^Samsung Galaxy S26\d/ });

    await expect(current).toBeInViewport();
    await expect(current).toHaveAttribute("aria-selected", "true");
    // The sheet has to stop moving before a swipe can prove that only the list moves.
    await expect.poll(async () => (await sheet.boundingBox())?.y).toBeCloseTo(844 * 0.15, 0);

    const touch = await page.context().newCDPSession(page);

    await touch.send("Input.synthesizeScrollGesture", { x: 195, y: 600, yDistance: -400 });
    await expect(current).not.toBeInViewport();
    expect((await sheet.boundingBox())?.y).toBeCloseTo(844 * 0.15, 0);

    await page.getByRole("searchbox", { name: FORM.phoneSearch }).fill("pixel 10 pro xl");
    await setup.options(FORM.phone).first().tap();
    await expect(sheet).toBeHidden();
    await setup.expectLink({ w: "1344", h: "2992" });
  });
});
