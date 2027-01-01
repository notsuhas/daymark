// Draws the film that shows the setup on iPhone. It needs ffmpeg, and a Mac for Apple's font.
// Run it from anywhere: bun run --cwd apps/web film
// Add numbers to get pictures of those seconds in /tmp instead: bun run --cwd apps/web film 12 30.5
import { chromium, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { LENGTH } from "../film/timeline";
import { DEPLOYMENT } from "../site.config";
import { sampleWallpaper } from "./sample-wallpaper";

const OUT = join(import.meta.dir, "../src/setup/film");
const WIDTH = 720;
const HEIGHT = 1280;
/** The film is 1080 by 1920. */
const SCALE = 1.5;
const FPS = 30;
const PAGES = 6;
/** Seconds. Each page draws a short part, then takes the next one that's left. */
const PART = 2;

// What ffmpeg does with the pictures. With the index first, a film can start before all of it is in.
const READ = `-v error -y -f image2pipe -c:v png -r ${FPS} -i -`.split(" ");
const FILM = [
  "-vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
  "-colorspace bt709 -color_primaries bt709 -color_trc bt709",
  "-c:v libx264 -preset slower -crf 21 -tune animation -movflags +faststart",
].flatMap((options) => options.split(" "));

const WALLPAPER = "cal=year&w=1206&h=2622";
const LINK = `${DEPLOYMENT.url}/wallpaper.png?${WALLPAPER}`;
/** When the lock screen at the end is looked at. */
const MORNING = new Date(2027, 5, 15, 5, 0);

const built = await Bun.build({
  entrypoints: [join(import.meta.dir, "../film/film.tsx")],
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
});
const textOf = (kind: string) => built.outputs.find(({ path }) => path.endsWith(kind))?.text();
const script = await textOf(".js");
const styles = await textOf(".css");
const font = await Bun.file(
  Bun.resolveSync(
    "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2",
    import.meta.dir,
  ),
).arrayBuffer();

if (!script || !styles) throw new Error("The film didn't build");

const browser = await chromium.launch();

async function open(): Promise<Page> {
  const page = await browser.newPage({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: SCALE,
    locale: "en-US",
  });

  page.on("pageerror", (error) => {
    throw error;
  });
  await page.clock.setFixedTime(MORNING);
  await page.setContent(`<!doctype html><style>@font-face { font-family: "Instrument Sans Variable";
    font-weight: 400 700; src: url(data:font/woff2;base64,${Buffer.from(font).toString("base64")}); }
    ${styles}</style><body style="font-family: 'Instrument Sans Variable'">.<div id="film"
    style="position: absolute; inset: 0" data-link="${LINK.replaceAll("&", "&amp;")}"
    data-wallpaper="${sampleWallpaper(WALLPAPER, "2027-06-15")}"></div>`);
  await page.evaluate("document.fonts.ready");
  await page.addScriptTag({ content: script ?? "" });

  return page;
}

/** Pictures of the given moments. One that looks like the one before it isn't taken again. */
async function shoot(page: Page, times: readonly number[]): Promise<Buffer[]> {
  const pictures: Buffer[] = [];
  let before = "";

  for (const time of times) {
    const now = await page.evaluate<string>(`show(${time})`);
    const last = pictures.at(-1);

    pictures.push(now === before && last ? last : await page.screenshot());
    before = now;
  }

  return pictures;
}

async function drawAll(): Promise<Buffer[]> {
  const parts: Buffer[][] = [];
  const left = Array.from({ length: LENGTH / PART }, (_, at) => at);
  const draw = async () => {
    const page = await open();

    for (let at = left.shift(); at !== undefined; at = left.shift()) {
      const start = at * PART;

      parts[at] = await shoot(
        page,
        Array.from({ length: PART * FPS }, (_, frame) => start + frame / FPS),
      );
    }
  };

  await Promise.all(Array.from({ length: PAGES }, draw));

  return parts.flat();
}

/** The end of the film, for the card that opens it. */
function lastOf({ length }: readonly Buffer[]): string[] {
  const picture = `select=eq(n\\,${length - 1}),scale=${WIDTH}:-1`;

  return `-vf ${picture} -frames:v 1 -update 1 -q:v 4`.split(" ");
}

async function film() {
  const pictures = await drawAll();
  const ffmpeg = Bun.spawn(
    [
      "ffmpeg",
      ...READ,
      ...FILM,
      join(OUT, "iphone.mp4"),
      ...lastOf(pictures),
      join(OUT, "iphone.jpg"),
    ],
    { stdin: "pipe", stderr: "inherit" },
  );

  for (const picture of pictures) {
    void ffmpeg.stdin.write(picture);
    await ffmpeg.stdin.flush();
  }

  await ffmpeg.stdin.end();
  if ((await ffmpeg.exited) !== 0) throw new Error("ffmpeg couldn't make the film");
}

const moments = process.argv.slice(2).map(Number);

if (moments.length > 0) {
  const pictures = await shoot(await open(), moments);

  await Promise.all(moments.map((at, n) => Bun.write(`/tmp/film-${at}.png`, pictures[n] ?? "")));
} else {
  await mkdir(OUT, { recursive: true });
  await film();
}

await browser.close();
