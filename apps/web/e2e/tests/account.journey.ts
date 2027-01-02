import type { Page } from "@playwright/test";

import { ACCOUNT, CALENDARS, FORM, KEEP, MEANING, NOTES } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

/** A passkey in a made-up security key, so no person has to touch anything. */
async function addPasskeys(page: Page) {
  const session = await page.context().newCDPSession(page);

  await session.send("WebAuthn.enable");
  await session.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
}

const yesterday = () =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Europe/Lisbon",
  }).format(Date.now() - 86_400_000);

const pictureAt = async (page: Page, link: string) => {
  const response = await page.request.get(link);

  return { status: response.status(), body: (await response.body()).toString("base64") };
};

// The Worker allows few new wallpapers a minute, so one journey covers a wallpaper's whole life.
test("a saved wallpaper changes behind one link, until it's deleted", async ({ page }) => {
  const setup = new Setup(page);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const mine = page.getByRole("dialog", { name: ACCOUNT.title, exact: true });

  await addPasskeys(page);

  // Notes have to be kept somewhere, so this design has no link without a login.
  await setup.open("/year");
  await setup.choose(MEANING.track, MEANING.tracks.wins);
  await expect(page.getByText(KEEP.needed)).toBeVisible();
  await expect(setup.link).toHaveCount(0);

  await button(KEEP.create).click();
  await expect(page.getByText(KEEP.saved)).toBeVisible();
  await expect(setup.link).toHaveValue(/\/w\/[0-9a-f]{32}\.png#[0-9a-f]{32}$/);

  const link = await setup.link.inputValue();
  const first = await pictureAt(page, link);

  expect(first.status).toBe(200);

  // A note colors its day on the phone.
  await setup.panel.getByRole("link", { name: ACCOUNT.title }).click();
  await expect(mine).toBeVisible();
  await expect(page).toHaveURL(/\/mine$/);
  await button(`${yesterday()}: ${NOTES.empty}`).click();
  await button(NOTES.win).click();
  await expect(button(`${yesterday()}: ${NOTES.win}`)).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await pictureAt(page, link)).body).not.toBe(first.body);

  // A second design joins the first, for the same phone, and the link stays.
  await page.reload();
  await button(ACCOUNT.calendars.goal).click();
  await setup.unfold();
  await setup.field(FORM.goal).fill("Ship it");
  await button(KEEP.add).click();
  await expect(page.getByText(KEEP.saved)).toBeVisible();
  await expect(setup.link).toHaveValue(link);

  // The passkey opens it again, in a browser that forgot everything.
  await page.goto("/mine");
  await button(ACCOUNT.logOut).click();
  await button(ACCOUNT.logIn).click();
  await expect(mine.getByRole("img", { name: "Ship it" })).toBeVisible();
  await expect(mine.getByRole("img", { name: CALENDARS.year.name })).toBeVisible();

  await button(ACCOUNT.editLabel("Ship it")).click();
  await setup.unfold();
  await setup.field(FORM.goal).fill("Ship it twice");
  await button(KEEP.save).click();
  await expect(page.getByText(KEEP.saved)).toBeVisible();

  await page.goto("/mine");
  await button(ACCOUNT.removeLabel("Ship it twice")).click();
  await expect(mine.getByRole("img")).toHaveCount(1);

  await button(ACCOUNT.delete).click();
  await button(ACCOUNT.deleteNow).click();
  await expect(button(ACCOUNT.logIn)).toBeVisible();
  expect((await pictureAt(page, link)).status).toBe(404);
});
