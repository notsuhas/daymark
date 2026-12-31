import { FORM, ZONE } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Studio } from "../support/studio";

test("a phone is found by typing and picked with the keyboard", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await studio.searchPhone("s26 galaxy");

  const options = page.getByRole("listbox", { name: FORM.phone }).getByRole("option");

  await expect(options.filter({ hasNotText: "S26" })).toHaveText([FORM.custom]);

  const names = await options.allInnerTexts();
  const ultra = names.findIndex((name) => name.startsWith("Samsung Galaxy S26 Ultra"));

  expect(ultra).toBeGreaterThan(0);

  for (let step = 0; step < ultra; step++) await studio.phone.press("ArrowDown");

  await studio.phone.press("Enter");
  await expect(options).toHaveCount(0);
  await expect(studio.phone).toHaveValue("Samsung Galaxy S26 Ultra");
  await studio.expectLink({ w: "1440", h: "3120" });
  await studio.expectPng(1440, 3120);
});

test("Escape keeps the phone that was chosen", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await studio.searchPhone("pixel");
  await studio.phone.press("Escape");
  await expect(studio.phone).toHaveValue("iPhone 17");
  await studio.expectLink({ w: "1206", h: "2622" });
});

test("a phone that isn't listed gets its own screen size", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await studio.searchPhone("nokia 3310");
  await expect(page.getByText(FORM.phoneEmpty)).toBeVisible();
  await page
    .getByRole("listbox", { name: FORM.phone })
    .getByRole("option", { name: FORM.custom })
    .click();

  await studio.fill(FORM.width, "1000");
  await studio.fill(FORM.height, "2100");
  await studio.expectLink({ w: "1000", h: "2100" });
  await studio.expectPng(1000, 2100);

  await studio.fill(FORM.height, "900");
  await expect(studio.field(FORM.height)).toHaveAttribute("aria-invalid", "true");
  await expect(studio.link).toBeHidden();
  await expect(studio.grid, "the preview stays while the size is wrong").toBeVisible();
});

test("a chosen time zone goes into the link", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await studio.expectLink({ tz: "Europe/Lisbon" });
  await page.getByRole("combobox", { name: ZONE.label }).selectOption("Pacific/Auckland");
  await studio.expectLink({ tz: "Pacific/Auckland" });
  await studio.expectPng(1206, 2622);
});
