import { devices } from "@playwright/test";

import { DEPLOYMENT } from "../../site.config";
import { LINK, PANEL, SETUP } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

const DOWNLOAD = `${DEPLOYMENT.repo}/releases/latest/download/daymark.apk`;

test("Android offers the Daymark app first and MacroDroid as another way", async ({ page }) => {
  const setup = new Setup(page);
  const download = setup.panel.getByRole("link", { name: SETUP.download });

  await setup.open("/year", "android");
  await expect(download).toHaveAttribute("href", DOWNLOAD);
  // A computer can't open the app, so it only offers to copy the link.
  await expect(setup.panel.getByRole("link", { name: LINK.openInApp })).toHaveCount(0);

  await setup.choose(SETUP.method, SETUP.methods.macrodroid);
  await expect(setup.panel.getByText(PANEL.lead(SETUP.methods.macrodroid))).toBeVisible();
  await expect(download).toHaveCount(0);
  await setup.expectPng(1080, 2340);
});

test.describe("on an Android phone", () => {
  const { userAgent, viewport, isMobile, hasTouch } = devices["Pixel 7"];

  test.use({ userAgent, viewport, isMobile, hasTouch });

  test("a tap hands the finished link to the app", async ({ page }) => {
    const setup = new Setup(page);

    await setup.open("/year", "this phone");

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
