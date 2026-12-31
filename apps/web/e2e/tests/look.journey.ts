import { FORM, HERO, LOOK } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { Studio } from "../support/studio";

test("a theme sets every color", async ({ page }) => {
  const studio = new Studio(page);
  const kelp = page.getByRole("button", { name: "Kelp" });

  await studio.open("/year");
  await studio.expectLink({ ground: "0a1420" });
  await kelp.click();
  await expect(kelp).toHaveAttribute("aria-pressed", "true");
  await studio.expectLink({
    ground: "0b1a14",
    lived: "a9d6b4",
    today: "ff8f6b",
    ahead: "1f3a2e",
    ink: "a9d6b4",
  });
  await studio.expectPng(1206, 2622);
});

test("marks, outline, count and daily line change the link", async ({ page }) => {
  const studio = new Studio(page);

  await studio.open("/year");
  await studio.expectLink({ mark: "stroke", now: "filled", label: "1", line: "0" });

  for (const mark of ["square", "diamond", "dot"] as const) {
    await studio.choose(LOOK.mark, LOOK.marks[mark]);
    await studio.expectLink({ mark });
  }

  await studio.choose(LOOK.now, LOOK.nows.outline);
  await page.getByRole("switch", { name: LOOK.label }).click();
  await page.getByRole("switch", { name: LOOK.line }).click();
  await studio.expectLink({ mark: "dot", now: "outline", label: "0", line: "1" });
  await studio.expectPng(1206, 2622);
});

test("own colors keep their opacity", async ({ page }) => {
  const studio = new Studio(page);
  const opacity = page.getByRole("slider", { name: LOOK.opacity(LOOK.colors.ahead) });

  await studio.open("/year");
  await page.getByRole("button", { name: LOOK.own }).click();
  await opacity.fill("50");
  await studio.expectLink({ ahead: "24384a80" });

  await studio.fill(LOOK.colors.ahead, "#ff0000");
  await studio.expectLink({ ahead: "ff000080" });
  await studio.expectPng(1206, 2622);

  await opacity.fill("100");
  await studio.expectLink({ ahead: "ff0000" });
});

test("the birthday in the introduction fills in the form", async ({ page }) => {
  const studio = new Studio(page);
  const place = new RegExp(HERO.place("[\\d,]+", "4,680"));

  await studio.open("/");
  await expect(page.getByText(HERO.empty)).toBeVisible();
  await studio.fill(HERO.bornLabel, "1996-03-14");
  await expect(page.getByText(place)).toBeVisible();
  await page.getByRole("link", { name: HERO.action }).click();
  await expect(studio.field(FORM.born)).toHaveValue("1996-03-14");
  await studio.expectLink({ cal: "life", born: "1996-03-14" });

  await page.getByRole("slider", { name: FORM.years }).fill("75");
  await studio.expectLink({ years: "75" });
});
