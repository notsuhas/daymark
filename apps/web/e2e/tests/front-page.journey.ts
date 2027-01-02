import type { Page } from "@playwright/test";

import { CALENDARS, HERO, PANEL, QUESTIONS, SHOWCASE } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

const PANEL_FILES = /\/assets\/panel-[^/]+\.js$/;
const [question] = QUESTIONS;

const setUpYear = (page: Page) =>
  page.getByRole("button", { name: `${SHOWCASE.open}: ${CALENDARS.year.name}` });

const pictureOf = (page: Page, label: string) =>
  page
    .getByRole("img", { name: label, exact: true })
    .evaluate((canvas) => (canvas instanceof HTMLCanvasElement ? canvas.toDataURL() : ""));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page can be read and its buttons lead somewhere", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: HERO.title })).toBeVisible();
    await expect(page.getByText(question?.body ?? "")).toBeHidden();
    await page.getByText(question?.title ?? "").click();
    await expect(page.getByText(question?.body ?? "")).toBeVisible();
    await setUpYear(page).click();
    await expect(page).toHaveURL(/\/year\??$/);
  });
});

test("the text stays put when the font comes late, and the browser keeps the font", async ({
  page,
}) => {
  await page.route(/\.woff2$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });

  const font = page.waitForResponse(/instrument-sans-latin-wght.*\.woff2$/);
  const lead = page.getByText(HERO.lead);

  await page.goto("/", { waitUntil: "commit" });

  const before = await lead.evaluate(async (element) => {
    await new Promise((resolve) => setTimeout(resolve, 400));

    return element.getBoundingClientRect().toJSON();
  });

  expect((await font).headers()["cache-control"]).toContain("immutable");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  expect(await lead.evaluate((element) => element.getBoundingClientRect().toJSON())).toEqual(
    before,
  );
});

test("the panel loads once a button comes into view", async ({ page }) => {
  const files: string[] = [];

  page.on("request", (request) => files.push(new URL(request.url()).pathname));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(files.filter((file) => PANEL_FILES.test(file))).toEqual([]);

  const loaded = page.waitForResponse(PANEL_FILES);

  await setUpYear(page).scrollIntoViewIfNeeded();
  await loaded;
  await setUpYear(page).click();
  await new Setup(page).expectOpen("year");
});

test("the phones show today, and move on at midnight", async ({ page }) => {
  await page.clock.install({ time: new Date("2027-03-04T23:58:30Z") });
  await page.goto("/");

  const time = page.locator(".hero-phone .lock-time");
  const date = page.locator(".hero-phone .lock-date");

  await expect(time).toHaveText("11:58");
  await expect(date).toHaveText("Thu Mar 4");

  const before = await pictureOf(page, HERO.phone);

  await page.clock.runFor(120_000);
  await expect(time).toHaveText("12:00");
  await expect(date).toHaveText("Fri Mar 5");
  expect(await pictureOf(page, HERO.phone)).not.toBe(before);
});

test("a birthday from the panel shows up in the life card", async ({ page }) => {
  const setup = new Setup(page);

  await page.goto("/");

  const card = page.locator(".calendar-card").first();
  const label = CALENDARS.life.name;

  await card.scrollIntoViewIfNeeded();
  await expect.poll(async () => (await pictureOf(page, label)).length).toBeGreaterThan(20_000);

  const sample = await pictureOf(page, label);

  await setup.open("/life?born=1960-05-01");
  await page.keyboard.press("Escape");
  await setup.expectClosed();
  await expect.poll(() => pictureOf(page, label)).not.toBe(sample);
});

/** A file that can't be loaded is an error in the console, which is the point here. */
// oxlint-disable-next-line no-empty-pattern -- Playwright only accepts a pattern here.
const failing = test.extend({ quietConsole: ({}, use) => use() });

failing("a panel that can't load says so, and opening it again tries again", async ({ page }) => {
  await page.goto("/");
  await page.route(PANEL_FILES, (route) => route.abort());
  await setUpYear(page).click();

  const problem = page.getByRole("alert");

  await expect(problem).toContainText(PANEL.missing);
  await expect(problem.getByRole("link", { name: PANEL.reload })).toHaveAttribute(
    "href",
    /\/year$/,
  );

  await page.goBack();
  await expect(problem).toBeHidden();

  await page.unroute(PANEL_FILES);
  await setUpYear(page).click();
  await new Setup(page).expectOpen("year");
  await expect(problem).toBeHidden();
});
