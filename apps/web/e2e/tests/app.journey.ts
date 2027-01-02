import { devices } from "@playwright/test";
import { existsSync } from "node:fs";

import { DEPLOYMENT } from "../../site.config";
import { LINK, MEANING, SETUP, SHORTCUTS } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

const DOWNLOAD = `${DEPLOYMENT.repo}/releases/latest/download/daymark.apk`;

test("Android offers the Daymark app", async ({ page }) => {
  const setup = new Setup(page);
  const download = setup.panel.getByRole("link", { name: SETUP.download });

  await setup.open("/year", "android");
  await expect(download).toHaveAttribute("href", DOWNLOAD);
  // A computer can't open the app, so it only offers to copy the link.
  await expect(setup.panel.getByRole("link", { name: LINK.openInApp })).toHaveCount(0);
  await setup.expectPng(1080, 2340);
});

test.describe("on an Android phone", () => {
  const { userAgent, viewport, isMobile, hasTouch } = devices["Pixel 7"];

  test.use({ userAgent, viewport, isMobile, hasTouch });

  test("a tap hands the finished link to the app", async ({ page }) => {
    const setup = new Setup(page);

    await setup.open("/year", "android");

    const open = setup.panel.getByRole("link", { name: LINK.openInApp });
    const address = (await open.getAttribute("href")) ?? "";
    const link = await setup.link.inputValue();

    expect(address).toContain(`intent://open?link=${encodeURIComponent(link)}#Intent;`);
    expect(address).toContain(`;package=${DEPLOYMENT.androidApp};`);
    // Links hold birth dates, so the page for phones without the app must not get one.
    expect(address.split("S.browser_fallback_url=")[1]).toBe(
      `${encodeURIComponent(`${DEPLOYMENT.url}/#setup`)};end`,
    );
  });
});

test.describe("the iPhone shortcut", () => {
  test.use({ timezoneId: "Asia/Kolkata" });

  test("fits the design and the time zone", async ({ page }) => {
    const setup = new Setup(page);
    const shortcut = setup.panel.getByRole("link", { name: SETUP.getShortcut });

    await setup.open("/year");
    await expect(shortcut).toHaveAttribute("href", "/shortcuts/330/Daymark.shortcut");

    await setup.choose(MEANING.track, MEANING.tracks.distance);
    await expect(shortcut).toHaveAttribute("href", "/shortcuts/330/Daymark%20Distance.shortcut");

    const file = await page.request.get((await shortcut.getAttribute("href")) ?? "");

    expect(file.status()).toBe(200);
    expect(file.headers()["content-disposition"]).toBe("attachment");
    // Every file signed by Apple starts with this.
    expect((await file.body()).subarray(0, 4).toString()).toBe("AEA1");
  });
});

test("every time zone has its shortcuts", () => {
  const newYear = Date.UTC(2027, 0, 1);
  const missing = Intl.supportedValuesOf("timeZone").flatMap((timeZone) => {
    const local = new Date(newYear).toLocaleString("sv", { timeZone }).replace(" ", "T");
    const folder = (Date.parse(`${local}Z`) - newYear) / 60_000;

    return Object.values(SHORTCUTS)
      .map(({ file }) => `public/shortcuts/${folder}/${file}.shortcut`)
      .filter((path) => !existsSync(path));
  });

  expect(missing).toEqual([]);
});
