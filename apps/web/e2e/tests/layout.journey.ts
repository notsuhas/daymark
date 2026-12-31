import type { Page } from "@playwright/test";

import { DATE, FORM, LOOK, PANEL } from "../../src/content";
import { expect, test } from "../support/journey";
import { layoutProblems } from "../support/layout";
import { Setup } from "../support/setup";

const SCREENS = [
  { width: 320, height: 568, isTouch: true },
  { width: 390, height: 844, isTouch: true },
  { width: 768, height: 1024, isTouch: true },
  { width: 1280, height: 800, isTouch: false },
  { width: 1440, height: 900, isTouch: false },
  { width: 3440, height: 1440, isTouch: false },
];

type TShow = (page: Page, setup: Setup) => Promise<unknown>;

/** Each journey measures every view on the way, to save loading the page again. */
const JOURNEYS: Record<string, [string, TShow][]> = {
  home: [
    ["the home page", (page) => page.goto("/")],
    [
      "the phone question",
      async (page) => {
        await page.goto("/year");
        await expect(page.getByRole("heading", { name: PANEL.phoneTitle })).toBeVisible();
      },
    ],
  ],
  life: [
    ["the life design", (_, setup) => setup.open("/life?born=1996-03-14")],
    [
      "the birthday calendar",
      async (page) => {
        await page.getByRole("button", { name: DATE.open(FORM.born) }).click();
        await expect(page.getByRole("grid")).toBeVisible();
      },
    ],
  ],
  year: [
    [
      "the year design",
      (_, setup) => setup.open("/year?quote=1&dx=5&clock=tall&widgets=bottom&ahead=ff0000"),
    ],
    [
      "the color picker",
      async (page) => {
        const { ahead } = LOOK.colors;

        await page.getByRole("group", { name: ahead, exact: true }).getByRole("button").click();
        await expect(page.getByRole("dialog", { name: ahead, exact: true })).toBeVisible();
      },
    ],
  ],
  goal: [
    ["the goal design", (_, setup) => setup.open("/goal?title=Run+the+whole+Lisbon+marathon")],
    [
      "the phone list",
      async (page, setup) => {
        if (await setup.picker(FORM.phone).count()) await setup.search(FORM.phone, "fold");
        else {
          await setup.openSheet(FORM.phone);
          await page.getByRole("searchbox", { name: FORM.phoneSearch }).fill("fold");
        }

        await expect(setup.options(FORM.phone).last()).toBeAttached();
      },
    ],
  ],
  mistakes: [
    [
      "a design with mistakes",
      (_, setup) => setup.open("/goal?title=Ship&to=2020-01-01&phone=custom&w=10"),
    ],
  ],
};

for (const { width, height, isTouch } of SCREENS) {
  test.describe(`${width} wide`, () => {
    test.use({ viewport: { width, height }, hasTouch: isTouch, isMobile: isTouch });

    for (const [name, views] of Object.entries(JOURNEYS)) {
      test(`${name} fits`, async ({ page }) => {
        const setup = new Setup(page);

        for (const [view, show] of views) {
          await show(page, setup);

          // The page can be a pixel wider for a moment while the panel slides in.
          await expect
            .poll(async () => (await layoutProblems(page)).sideways, `${view}: sideways scroll`)
            .toBe(0);

          const { short, wide, clipped } = await layoutProblems(page);

          expect.soft(clipped, `${view}: clipped text`).toEqual([]);

          if (isTouch) expect.soft(short, `${view}: controls under 44px tall`).toEqual([]);
          if (width === 3440) expect.soft(wide, `${view}: controls wider than 40rem`).toEqual([]);
        }
      });
    }
  });
}
