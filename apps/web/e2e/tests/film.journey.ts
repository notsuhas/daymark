import { CALENDARS, FILM, SETUP } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

const WINDOWS = [
  { name: "a phone", size: { width: 375, height: 667 } },
  { name: "a wide screen", size: { width: 2560, height: 1080 } },
];

for (const { name, size } of WINDOWS) {
  test(`on ${name}, the film opens over the panel and Escape only closes the film`, async ({
    page,
  }) => {
    const setup = new Setup(page);
    const player = page.getByRole("dialog", { name: FILM.titles["iphone-27"] });
    const card = setup.panel.getByRole("button", { name: FILM.titles["iphone-27"] });

    await page.setViewportSize(size);
    await setup.open("/year");
    await card.click();
    await expect(player).toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Escape");
    await expect(player).toBeHidden();
    await expect(card).toBeFocused();
    await setup.expectOpen("year");

    await card.click();
    await player.getByRole("button", { name: FILM.close }).click();
    await expect(player).toBeHidden();
    await expect(setup.panel).toHaveAccessibleName(CALENDARS.year.name);
  });
}

test("the front page has the film too, and only loads it once it's opened", async ({ page }) => {
  const parts: number[] = [];

  page.on("response", (response) => {
    if (response.url().endsWith(".mp4")) parts.push(response.status());
  });
  await page.goto("/");
  await page.getByText(SETUP.names.iphone).click();
  await page.getByText(SETUP.byHand).click();

  const card = page.getByRole("button", { name: FILM.titles["iphone-27"] });

  await expect(card.locator("img")).toHaveJSProperty("complete", true);
  expect(parts).toEqual([]);
  await card.click();
  await expect(page.getByRole("dialog", { name: FILM.titles["iphone-27"] })).toBeInViewport({
    ratio: 1,
  });
  await expect.poll(() => parts).toContain(206);

  const film = page.locator("dialog:popover-open video");
  const seconds = () => film.evaluate((video) => "currentTime" in video && video.currentTime);

  await expect.poll(seconds).toBeGreaterThan(0);
});

test("each way to set up a phone has its own films", async ({ page }) => {
  const setup = new Setup(page);
  const films = setup.panel.locator(".film-card");

  await setup.open("/year");
  await expect(films).toHaveText([/iOS 27/, /iOS 26/]);

  await setup.open("/year", "android");
  await expect(films).toHaveText([/Android/]);
});
