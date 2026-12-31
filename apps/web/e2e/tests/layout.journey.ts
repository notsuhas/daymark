import { FORM, LINK } from "../../src/content/strings";
import { expect, test } from "../support/journey";
import { layoutProblems } from "../support/layout";
import { Studio } from "../support/studio";

const SCREENS = [
  { width: 320, height: 568, isTouch: true },
  { width: 390, height: 844, isTouch: true },
  { width: 768, height: 1024, isTouch: true },
  { width: 1280, height: 800, isTouch: false },
  { width: 1600, height: 1000, isTouch: false },
];

const ADDRESSES = [
  "/",
  "/life?born=1996-03-14",
  "/year?line=1&dx=5",
  "/goal?title=Run+the+whole+Lisbon+marathon+2027",
  "/goal?title=Ship&to=2020-01-01&phone=custom&w=10",
];

for (const { width, height, isTouch } of SCREENS) {
  test.describe(`${width} wide`, () => {
    test.use({ viewport: { width, height }, hasTouch: isTouch, isMobile: isTouch });

    for (const address of ADDRESSES) {
      test(`${address} fits`, async ({ page }) => {
        const studio = new Studio(page);

        await studio.open(address);
        await expect(page.getByRole("heading", { name: LINK.title })).toBeVisible();

        const { sideways, short, clipped } = await layoutProblems(page);

        expect.soft(sideways, "horizontal scroll").toBeLessThanOrEqual(0);
        expect.soft(clipped, "clipped text").toEqual([]);

        if (isTouch) expect.soft(short, "controls under 44px tall").toEqual([]);
      });
    }

    test("the phone list fits", async ({ page }) => {
      const studio = new Studio(page);

      await studio.open("/year");
      await studio.searchPhone("fold");
      await expect(
        page.getByRole("listbox", { name: FORM.phone }).getByRole("option", { name: FORM.custom }),
      ).toBeAttached();

      const { sideways, short } = await layoutProblems(page);

      expect.soft(sideways, "horizontal scroll").toBeLessThanOrEqual(0);

      if (isTouch) expect.soft(short, "controls under 44px tall").toEqual([]);
    });
  });
}
