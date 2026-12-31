import type { Locator, Page } from "@playwright/test";

import { LOCK, PREVIEW } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { expectSameMarks } from "../support/marks";
import { Setup } from "../support/setup";

async function centerOf(handle: Locator) {
  await handle.scrollIntoViewIfNeeded();

  const box = await handle.boundingBox();

  if (!box) throw new Error("There is nothing to drag");

  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function drag(page: Page, handle: Locator, by: { x: number; y: number }) {
  const from = await centerOf(handle);

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + by.x, from.y + by.y, { steps: 8 });
  await page.mouse.up();
}

test("dragging moves the marks and leaves the panel open", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");

  const screen = await setup.screen.boundingBox();

  if (!screen) throw new Error("The preview should be visible");

  await drag(page, setup.grid, { x: screen.width * 0.1, y: screen.height * 0.3 });
  await expect.poll(async () => Number((await setup.query())["dx"])).toBeCloseTo(10, 0);
  expect(Number((await setup.query())["dy"])).toBeCloseTo(30, 0);
  await setup.expectLink({ size: "100" });
  await setup.expectOpen("year");
  await setup.expectPng(1206, 2622);

  await page.getByRole("button", { name: PREVIEW.reset }).click();
  await setup.expectLink({ dx: "0", dy: "0", size: "100" });
});

test("dragging a corner resizes the marks", async ({ page }) => {
  const setup = new Setup(page);
  const corner = page.getByTitle(PREVIEW.corner).last();
  const size = async () => Number((await setup.query())["size"]);

  await setup.open("/year");
  await drag(page, corner, { x: -30, y: -40 });
  await expect.poll(size).toBeLessThan(100);
  await setup.expectLink({ dx: "0", dy: "0" });

  const smaller = await size();

  await drag(page, corner, { x: 20, y: 25 });
  await expect.poll(size).toBeGreaterThan(smaller);
  await setup.expectOpen("year");
});

test("the keyboard moves and resizes the marks", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await setup.grid.focus();

  for (const key of ["ArrowRight", "ArrowRight", "ArrowUp", "+", "+", "-"]) {
    await page.keyboard.press(key);
  }

  await setup.expectLink({ dx: "2", dy: "-1", size: "105" });
});

test("the marks move out of the way of the clock and widgets", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year?label=0");

  const regular = await expectSameMarks(setup);

  await setup.choose(LOCK.widgets, LOCK.places.top);
  await setup.expectLink({ widgets: "top" });

  const underWidgets = await expectSameMarks(setup);

  await setup.choose(LOCK.widgets, LOCK.places.bottom);
  await setup.expectLink({ widgets: "bottom" });

  const overWidgets = await expectSameMarks(setup);

  await setup.choose(LOCK.widgets, LOCK.places.none);
  await setup.choose(LOCK.clock, LOCK.clocks.small);
  await setup.expectLink({ clock: "small", widgets: "none" });

  const small = await expectSameMarks(setup);

  await setup.choose(LOCK.clock, LOCK.clocks.tall);
  await setup.expectLink({ clock: "tall", stretch: "100" });

  const tall = await expectSameMarks(setup);

  expect(underWidgets.top).toBeGreaterThan(regular.top);
  expect(overWidgets.bottom).toBeLessThan(regular.bottom);
  expect(small.top).toBeLessThan(regular.top);
  expect(tall.top).toBeGreaterThan(underWidgets.top);

  await page.getByRole("slider", { name: LOCK.stretch }).focus();
  await page.keyboard.press("Home");
  await setup.expectLink({ stretch: "0" });
  expect((await expectSameMarks(setup)).top).toBeCloseTo(regular.top, 2);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("a finger moves the marks, not the panel", async ({ page }) => {
    const setup = new Setup(page);

    await setup.open("/year");

    const { x, y } = await centerOf(setup.grid);
    const touch = await page.context().newCDPSession(page);

    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });

    for (let step = 1; step <= 8; step++) {
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y + step * 15 }],
      });
    }

    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(async () => Number((await setup.query())["dy"])).toBeGreaterThan(5);
    await setup.expectOpen("year");
  });
});
