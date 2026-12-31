import { CALENDARS, FORM, LINK, LOOK } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Studio } from "../support/studio";

test("a refresh keeps the design", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/goal");
  await studio.fill(FORM.goal, "Ship it");
  await studio.choose(LOOK.mark, LOOK.marks.diamond);
  await studio.expectLink({ title: "Ship it", mark: "diamond" });
  await expect(page).toHaveURL(/\/goal\?.*mark=diamond/);

  const before = await studio.query();

  await page.reload();
  await studio.expectLink(before);
  await expect(studio.field(FORM.goal)).toHaveValue("Ship it");
  await expect(page).toHaveTitle(CALENDARS.goal.title);
});

test("the copy button puts the link on the clipboard", async ({ page, context }) => {
  const studio = new Studio(page);

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await studio.open("/year");

  const link = await studio.link.inputValue();

  await page.getByRole("button", { name: LINK.copy }).first().click();
  await expect(page.getByRole("button", { name: LINK.copied })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await expect(page.getByRole("button", { name: LINK.copied })).toBeHidden();
});

test("Back returns to the design after opening the wallpaper", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await studio.choose(FORM.group, FORM.groups.quarters);
  await expect(page).toHaveURL(/group=quarters/);

  await page.goto(await studio.link.inputValue());
  await page.goBack();
  await studio.expectLink({ cal: "year", group: "quarters" });
});

test("Back leaves a design instead of stepping through every edit", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/life");
  await studio.open("/year");
  await studio.choose(LOOK.mark, LOOK.marks.dot);
  await expect(page).toHaveURL(/mark=dot/);
  await page.goBack();
  await expect(page).toHaveURL(/\/life$/);
  await expect(studio.option(FORM.calendar, CALENDARS.life.name).getByRole("radio")).toBeChecked();
});

test("Back returns to the calendar chosen before", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/goal");
  await studio.fill(FORM.goal, "Ship it");
  await expect(page).toHaveURL(/title=Ship/);
  await studio.count("year");
  await expect(page).toHaveURL(/\/year/);
  await page.goBack();
  await expect(studio.field(FORM.goal)).toHaveValue("Ship it");
  await studio.expectLink({ cal: "goal", title: "Ship it" });
});
