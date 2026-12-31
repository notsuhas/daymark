// Draws the share image and the home screen icon with the installed Google Chrome.
// Run it from anywhere: bun apps/web/scripts/share-images.ts
import { designFromQuery, parseDay, renderFlat } from "@daymark/core";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { constants, deflateRawSync } from "node:zlib";

import { HERO, SITE } from "../src/content/strings";

const CHROME =
  process.env["CHROME"] ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PUBLIC = join(import.meta.dir, "../public");
const FONT = Bun.resolveSync(
  "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2",
  import.meta.dir,
);
const WIDTH = 1200;
const HEIGHT = 630;
const ICON = 180;

/** A fixed day, so running this again gives the same picture. */
const WALLPAPER = "cal=year&w=1206&h=2622&mark=dot";
const DAY = "2026-06-15";

/** The site's background and text colors from tokens.css. */
const SITE_COLORS = { ground: "#0c0e12", text: "#f3f5f8", muted: "#9ba4b2" };

async function dataUrl(path: string, type: string): Promise<string> {
  return `data:${type};base64,${Buffer.from(await Bun.file(path).arrayBuffer()).toString("base64")}`;
}

function wallpaper(): string {
  const parsed = designFromQuery(new URLSearchParams(WALLPAPER));
  const today = parseDay(DAY);

  if (!parsed.ok || today === undefined) throw new Error("The sample wallpaper is invalid");

  const png = renderFlat(parsed.design, today, (raw) =>
    deflateRawSync(raw, { finishFlush: constants.Z_FULL_FLUSH }),
  );

  return `data:image/png;base64,${Buffer.concat(png).toString("base64")}`;
}

async function shareImage(): Promise<string> {
  const logo = await dataUrl(join(PUBLIC, "favicon.svg"), "image/svg+xml");

  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Site; font-weight: 400 700; src: url(${await dataUrl(FONT, "font/woff2")}); }
    body { position: relative; overflow: hidden; width: ${WIDTH}px; height: ${HEIGHT}px; margin: 0;
      background: ${SITE_COLORS.ground}; color: ${SITE_COLORS.text}; font-family: Site; }
    .name { position: absolute; top: 64px; left: 72px; display: flex; align-items: center; gap: 18px;
      font-size: 34px; font-weight: 600; }
    .name img { width: 52px; }
    h1 { position: absolute; bottom: 118px; left: 72px; width: 680px; margin: 0; font-size: 76px;
      font-weight: 650; line-height: 1.04; letter-spacing: -0.035em; text-wrap: balance; }
    p { position: absolute; bottom: 60px; left: 72px; margin: 0; color: ${SITE_COLORS.muted}; font-size: 28px; }
    .phone { position: absolute; top: 34px; left: 836px; width: 248px; border: 8px solid #050506;
      border-radius: 48px; box-shadow: 0 0 0 3px #8d9097; }
  </style>
  <div class="name"><img src="${logo}">${SITE.name}</div>
  <h1>${HERO.title}</h1><p>${HERO.note}</p><img class="phone" src="${wallpaper()}">`;
}

/** iOS rounds the corners itself, so the icon has to reach them. */
async function icon(): Promise<string> {
  const favicon = await Bun.file(join(PUBLIC, "favicon.svg")).text();
  const square = favicon.replace(/(<rect width="64" height="64") rx="\d+"/, "$1");

  if (square === favicon)
    throw new Error("The favicon background has changed. Update this script.");

  return `<!doctype html><style>body { margin: 0 } svg { display: block; width: ${ICON}px }</style>${square}`;
}

async function capture(html: string, file: string, width: number, height: number) {
  const folder = await mkdtemp(join(tmpdir(), "daymark-"));

  try {
    const page = join(folder, "page.html");

    await Bun.write(page, html);

    const chrome = Bun.spawn(
      [
        CHROME,
        "--headless=new",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--no-first-run",
        `--user-data-dir=${join(folder, "profile")}`,
        `--window-size=${width},${height}`,
        `--screenshot=${join(PUBLIC, file)}`,
        `file://${page}`,
      ],
      { stdout: "ignore", stderr: "pipe", timeout: 30_000 },
    );

    if ((await chrome.exited) !== 0) throw new Error(await new Response(chrome.stderr).text());
  } finally {
    await rm(folder, { recursive: true, force: true, maxRetries: 5 });
  }
}

await capture(await shareImage(), "og.png", WIDTH, HEIGHT);
await capture(await icon(), "apple-touch-icon.png", ICON, ICON);
