// Draws the share image and the home screen icon with the installed Google Chrome.
// Run it from anywhere: bun apps/web/scripts/share-images.ts
import { designFromQuery, parseDay, renderFlat, THEMES } from "@daymark/core";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { constants, deflateRawSync } from "node:zlib";

import { HERO, SITE } from "../src/content/strings";

const CHROME =
  process.env["CHROME"] ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PUBLIC = join(import.meta.dir, "../public");
const FONT = Bun.resolveSync(
  "@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2",
  import.meta.dir,
);
const THEME = THEMES[0];
const WIDTH = 1200;
const HEIGHT = 630;
const ICON = 180;

/** A fixed day, so running this again gives the same picture. */
const WALLPAPER = "cal=year&w=1206&h=2622";
const DAY = "2026-06-15";

const PHONE = { x: 830, y: 52, width: 284, radius: 44 };
const FIELD = { columns: 50, rows: 21, lived: 418 };
const WORDS = { columns: 31, firstRow: 12 };
const PHONE_GAP = { firstColumn: 34, lastColumn: 46, firstRow: 1 };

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

/** Marks fill the whole image and leave out the cells behind the words and the phone. */
function field(): string {
  const pitch = WIDTH / FIELD.columns;
  const marks: string[] = [];

  for (let index = 0; index < FIELD.columns * FIELD.rows; index++) {
    const column = index % FIELD.columns;
    const row = Math.floor(index / FIELD.columns);

    if (row >= WORDS.firstRow && column < WORDS.columns) continue;
    if (
      row >= PHONE_GAP.firstRow &&
      column >= PHONE_GAP.firstColumn &&
      column <= PHONE_GAP.lastColumn
    ) {
      continue;
    }

    const state = index === FIELD.lived ? "today" : index < FIELD.lived ? "lived" : "ahead";
    const scale = state === "today" ? 1.28 : 1;
    const width = pitch * 0.34 * scale;
    const height = pitch * 0.76 * scale;
    const x = (column + 0.5) * pitch - width / 2;
    const y = (row + 0.5) * (HEIGHT / FIELD.rows) - height / 2;

    marks.push(
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${width / 2}" fill="#${THEME[state]}"/>`,
    );
  }

  return `<svg width="${WIDTH}" height="${HEIGHT}">${marks.join("")}</svg>`;
}

async function shareImage(): Promise<string> {
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Overpass; font-weight: 100 900; src: url(${await dataUrl(FONT, "font/woff2")}); }
    body { margin: 0; background: #${THEME.ground}; color: #${THEME.lived}; font-family: Overpass; }
    svg, img, div { position: absolute; }
    svg { inset: 0; }
    div { left: 60px; bottom: 44px; }
    h1 { margin: 0; font-size: 132px; font-weight: 750; line-height: 1; letter-spacing: -0.04em; }
    p { margin: 8px 0 0; font-size: 34px; line-height: 1.3; }
    img { left: ${PHONE.x}px; top: ${PHONE.y}px; width: ${PHONE.width}px; border-radius: ${PHONE.radius}px;
      box-shadow: 0 0 0 3px #${THEME.lived}; }
  </style>${field()}<div><h1>${SITE.name}</h1><p>${HERO.title}</p></div><img src="${wallpaper()}">`;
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
