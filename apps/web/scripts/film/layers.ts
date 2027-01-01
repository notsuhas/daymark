import { join } from "node:path";
import type { Browser, Locator } from "@playwright/test";

import type { IFilm } from "../../film/film";
import { sampleWallpaper } from "../sample-wallpaper";
import { SCALE } from "./compose";

const MIDNIGHT = new Date(2027, 5, 15, 0, 0);

interface ILayers {
  html: string;
  script: string;
}

const textOf = async (built: Bun.BuildOutput, kind: string) =>
  (await built.outputs.find(({ path }) => path.endsWith(kind))?.text()) ?? "";

/** The page that draws everything that goes over the recordings. */
export async function layersPage(): Promise<ILayers> {
  const built = await Bun.build({
    entrypoints: [join(import.meta.dir, "../../film/layers.tsx")],
    target: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const font = await Bun.file(
    Bun.resolveSync(
      "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2",
      import.meta.dir,
    ),
  ).arrayBuffer();

  return {
    script: await textOf(built, ".js"),
    html: `<!doctype html><style>@font-face { font-family: "Instrument Sans Variable";
      font-weight: 400 700; src: url(data:font/woff2;base64,${Buffer.from(font).toString("base64")}); }
      ${await textOf(built, ".css")}</style><body>.`,
  };
}

/** Takes pictures of everything that goes over the recordings. */
export async function drawLayers(
  film: IFilm,
  folder: string,
  browser: Browser,
  { html, script }: ILayers,
): Promise<void> {
  const page = await browser.newPage({ deviceScaleFactor: SCALE, locale: "en-US" });
  const wallpaper = sampleWallpaper("cal=life&born=1996-03-14&w=1206&h=2622", "2027-06-15");

  await page.clock.setFixedTime(MIDNIGHT);
  await page.setContent(html);
  await page.addScriptTag({ content: script });
  await page.evaluate(`draw(${JSON.stringify({ film, wallpaper })})`);
  await page.evaluate("document.fonts.ready");

  const shoot = (piece: Locator, name: string) =>
    piece.screenshot({ path: join(folder, `${name}.png`), omitBackground: true });

  await shoot(page.locator(".stage"), "stage");
  await shoot(page.locator(".finger"), "finger");
  await shoot(page.locator(".morning"), "end");

  for (const [at, title] of (await page.locator("h1").all()).entries())
    await shoot(title, `title-${at}`);

  await page.close();
}
