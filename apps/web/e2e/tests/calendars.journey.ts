import { CALENDARS, FORM, LINK, SHOWCASE } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Studio } from "../support/studio";

const IPHONE_17 = [1206, 2622] as const;

test("a birthday becomes a life wallpaper", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/life");
  await expect(page.getByText(LINK.incomplete)).toBeVisible();
  await expect(studio.link).toBeHidden();

  await studio.fill(FORM.born, "1996-03-14");
  await studio.expectLink({ cal: "life", born: "1996-03-14", tz: "Europe/Lisbon", w: "1206" });
  await studio.expectPng(...IPHONE_17);
});

for (const group of ["whole", "months", "quarters"] as const) {
  test(`a year arranged as ${group}`, async ({ page }) => {
    const studio = new Studio(page);

    await studio.open("/");
    await studio.count("year");
    await studio.choose(FORM.group, FORM.groups[group]);
    await studio.expectLink({ cal: "year", group });
    await studio.expectPng(...IPHONE_17);
  });
}

test("a goal needs a name and a deadline after its start", async ({ page }) => {
  const studio = new Studio(page);
  const deadline = studio.field(FORM.to);
  const problem = page.getByText("The deadline has to be after the start date");

  await studio.open("/goal");
  await expect(page.getByText(LINK.incomplete)).toBeVisible();

  await studio.fill(FORM.goal, "Lisbon half");
  await studio.fill(FORM.from, "2026-11-01");
  await studio.fill(FORM.to, "2026-10-01");
  await expect(problem).toBeVisible();
  await expect(deadline).toHaveAttribute("aria-invalid", "true");
  await expect(studio.link).toBeHidden();

  await studio.fill(FORM.to, "2027-03-14");
  await expect(problem).toBeHidden();
  await studio.expectLink({
    cal: "goal",
    title: "Lisbon half",
    from: "2026-11-01",
    to: "2027-03-14",
  });
  await studio.expectPng(...IPHONE_17);
});

for (const calendar of ["year", "goal"] as const) {
  test(`picking the ${calendar} example opens that calendar`, async ({ page }) => {
    const studio = new Studio(page);
    const choice = studio.option(FORM.calendar, CALENDARS[calendar].name);

    await studio.open("/");
    await page.getByRole("link", { name: SHOWCASE.pick[calendar] }).click();
    await expect(page).toHaveURL(new RegExp(`/${calendar}.*#make$`));
    await expect(choice.getByRole("radio")).toBeChecked();
  });
}
