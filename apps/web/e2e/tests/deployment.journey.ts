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

test("Android can check that the app may open this site's links", async ({ request }) => {
  const response = await request.get("/.well-known/assetlinks.json", { maxRedirects: 0 });

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(await response.json()).toMatchObject([
    {
      target: {
        package_name: DEPLOYMENT.androidApp,
        sha256_cert_fingerprints: [DEPLOYMENT.androidKey],
      },
    },
  ]);
});

test("a file that doesn't exist is not found", async ({ request }) => {
  expect((await request.get("/assets/gone.js")).status()).toBe(404);
  expect((await request.get("/mine")).status()).toBe(200);
});
