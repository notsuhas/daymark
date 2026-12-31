import { DEPLOYMENT } from "../../site.config";
import { expect, test } from "../support/journey";

test("the page and llms.txt give this deployment's address and source", async ({ request }) => {
  const [page, guide] = await Promise.all(
    ["/", "/llms.txt"].map(async (path) => (await request.get(path)).text()),
  );

  expect(page).toContain(`content="${DEPLOYMENT.url}/"`);
  expect(guide).toContain(`${DEPLOYMENT.url}/wallpaper.png?`);
  expect(guide).toContain(DEPLOYMENT.repo);
  expect(`${page}${guide}`).not.toMatch(/%[A-Z]+%/);
});
