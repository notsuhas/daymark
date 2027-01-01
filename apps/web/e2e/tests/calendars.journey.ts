import { DATE, FORM, LINK } from "../../src/content";
import { expect, test } from "../support/journey";
import { Setup } from "../support/setup";

const IPHONE_18_PRO = [1206, 2622] as const;

test("a typed birthday becomes a life wallpaper", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/life");
  await expect(page.getByText(LINK.incomplete)).toBeVisible();
  await expect(setup.link).toBeHidden();

  await setup.typeDate(FORM.born, "03141996");
  await setup.expectLink({ cal: "life", born: "1996-03-14", tz: "Europe/Lisbon", years: "90" });
  await setup.expectPng(...IPHONE_18_PRO);

  const years = setup.panel.getByRole("slider", { name: FORM.years });

  await years.focus();
  await page.keyboard.press("ArrowLeft");
  await setup.expectLink({ years: "89" });
});

test("a birthday is picked from the calendar with the mouse", async ({ page }) => {
  const setup = new Setup(page);
  const popover = page.getByRole("dialog", { name: FORM.born });

  await setup.open("/life");
  await page.getByRole("button", { name: DATE.open(FORM.born) }).click();
  await popover.getByRole("option", { name: "1988", exact: true }).click();
  await popover.getByRole("option", { name: "Jul", exact: true }).click();
  await popover.getByRole("button", { name: DATE.next }).click();
  await popover.getByRole("gridcell", { name: /August 9, 1988/ }).click();

  await expect(popover).toBeHidden();
  await setup.expectLink({ born: "1988-08-09" });
  await expect(setup.date(FORM.born).getByRole("spinbutton", { name: "year" })).toHaveValue("1988");
});

test("a birthday is picked from the calendar with the keyboard", async ({ page }) => {
  const setup = new Setup(page);
  const popover = page.getByRole("dialog", { name: FORM.born });
  const opener = page.getByRole("button", { name: DATE.open(FORM.born) });

  // The years start 30 years back.
  await page.clock.setFixedTime(new Date("2026-06-15T12:00:00Z"));
  await setup.open("/life");
  await opener.press("Enter");
  await expect(popover.getByRole("option", { name: "1996", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await expect(popover.getByRole("option", { name: "2001", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(popover.getByRole("option", { name: "Jan", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");

  const days = popover.getByRole("grid");

  await expect(days).toBeVisible();

  // Tab reaches the days after the arrows and the month and year buttons.
  for (let tab = 0; tab < 6 && !(await days.locator(":focus").count()); tab++) {
    await page.keyboard.press("Tab");
  }

  await expect(days.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");

  await expect(popover).toBeHidden();
  await expect(opener).toBeFocused();
  await expect.poll(async () => (await setup.query())["born"]).toMatch(/^2001-02-/);
});

test("a birthday in the future is explained and gets no link", async ({ page }) => {
  const setup = new Setup(page);

  await setup.open("/life");
  await setup.typeDate(FORM.born, "03142090");
  await expect(setup.panel.getByText(/^Choose .+ or earlier\.$/)).toBeVisible();
  await expect(setup.link).toBeHidden();
});

for (const group of ["whole", "months", "quarters"] as const) {
  test(`a year arranged as ${group}`, async ({ page }) => {
    const setup = new Setup(page);

    await setup.open("/year");
    await setup.choose(FORM.group, FORM.groups[group]);
    await setup.expectLink({ cal: "year", group });
    await setup.expectPng(...IPHONE_18_PRO);
  });
}

test("a goal needs a name and a deadline after its start", async ({ page }) => {
  const setup = new Setup(page);
  const problem = setup.panel.getByText("The deadline has to be after the start date");

  await setup.open("/goal");
  await expect(page.getByText(LINK.incomplete)).toBeVisible();

  await setup.field(FORM.goal).fill("Lisbon half");
  await setup.typeDate(FORM.from, "11012026");
  await setup.typeDate(FORM.to, "10012026");
  await expect(problem).toBeVisible();
  await expect(setup.link).toBeHidden();

  await setup.typeDate(FORM.to, "03142027");
  await expect(problem).toBeHidden();
  await setup.expectLink({
    cal: "goal",
    title: "Lisbon half",
    from: "2026-11-01",
    to: "2027-03-14",
  });
  await setup.expectPng(...IPHONE_18_PRO);
});
