import { CALENDARS, EDIT, FORM, HERO, LINK, LOOK, SHOWCASE } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

test("a refresh keeps the design", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/goal");
  await setup.field(FORM.goal).fill("Ship it");
  await page.getByRole("switch", { name: LOOK.quote }).click();
  await setup.expectLink({ title: "Ship it", quote: "1" });
  await expect(page).toHaveURL(/\/goal\?.*quote=1/);

  const before = await setup.query();

  await page.reload();
  await setup.expectLink(before);
  await expect(setup.field(FORM.goal)).toHaveValue("Ship it");
  await setup.expectOpen("goal");
});

test("Back and Forward keep the design", async ({ page }) => {
  const setup = new Setup(page);

  await page.goto("/");
  await page.getByRole("button", { name: `${SHOWCASE.open}: ${CALENDARS.year.name}` }).click();
  await setup.pickPlatform("iphone");
  await setup.choose(FORM.group, FORM.groups.quarters);
  await expect(page).toHaveURL(/group=quarters/);

  await page.goBack();
  await setup.expectClosed();
  await page.goForward();
  await setup.expectOpen("year");
  await setup.expectLink({ cal: "year", group: "quarters" });
});

test("Back right after an edit doesn't lose it", async ({ page }) => {
  const setup = new Setup(page);

  await page.goto("/");
  await page.getByRole("button", { name: `${SHOWCASE.open}: ${CALENDARS.year.name}` }).click();
  await setup.pickPlatform("iphone");
  await setup.option(FORM.group, FORM.groups.quarters).click();
  await page.evaluate("history.back()");
  await setup.expectClosed();
  await page.goForward();
  await setup.expectOpen("year");
  await setup.expectLink({ cal: "year", group: "quarters" });
});

test("closing and opening another calendar keeps the look", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await page.getByRole("switch", { name: LOOK.quote }).click();
  await page.keyboard.press("Escape");
  await setup.expectClosed();
  await page.getByRole("button", { name: `${SHOWCASE.open}: ${CALENDARS.goal.name}` }).click();
  await setup.expectOpen("goal");
  await setup.field(FORM.goal).fill("Ship it");
  await setup.expectLink({ cal: "goal", quote: "1" });
});

test("the copy button puts the link on the clipboard", async ({ page, context }) => {
  const setup = new Setup(page);

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await setup.open("/year");

  const link = await setup.link.inputValue();
  const copy = setup.panel.getByRole("button", { name: LINK.copy });
  const copied = setup.panel.getByRole("button", { name: LINK.copied });

  await copy.click();
  await expect(copied).toBeVisible();
  expect(await page.evaluate("navigator.clipboard.readText()")).toBe(link);
  await expect(copied).toBeHidden();
});

test("a finished link can be pasted on the front page and changed", async ({ page }) => {
  const setup = new Setup(page);
  const field = page.getByRole("textbox", { name: EDIT.field });
  const edit = page.getByRole("button", { name: EDIT.action, exact: true });

  await setup.open(
    "/goal?title=Ship+it+%26+rest&quote=1&widgets=bottom&dx=5&today=ff000080&phone=iphone-15-pro-max&w=1290&h=2796",
  );
  await setup.expectLink({ title: "Ship it & rest", w: "1290" });

  const before = await setup.query();
  const link = await setup.link.inputValue();

  await page.goto("/");
  await page.getByRole("link", { name: HERO.edit }).click();
  await field.fill("not a link");
  await edit.click();
  await expect(page.getByText(EDIT.unknown)).toBeVisible();

  await field.fill(link);
  await expect(page.getByText(EDIT.unknown)).toBeHidden();
  await field.press("Enter");
  await setup.expectReady();
  await setup.expectOpen("goal");
  expect(await setup.query()).toEqual(before);
  await expect(setup.picker(FORM.phone)).toHaveValue("iPhone 15 Pro Max");

  await setup.field(FORM.goal).fill("Ship it again");
  await setup.expectLink({ ...before, title: "Ship it again" });
});

test("Back returns to the design after opening the wallpaper", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/year");
  await setup.choose(FORM.group, FORM.groups.quarters);
  await expect(page).toHaveURL(/group=quarters/);

  await page.goto(await setup.link.inputValue());
  await page.goBack();
  await setup.expectLink({ cal: "year", group: "quarters" });
});
