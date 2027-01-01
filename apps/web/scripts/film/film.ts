// Puts the recordings of the setup together as films, with a voice. It needs ffmpeg and uv, and a
// Mac for Apple's font. The first time, it downloads the voice, which then runs on this computer.
// Run it from anywhere: bun run --cwd apps/web film
// Name a film to make only that one: bun run --cwd apps/web film android
import { chromium } from "@playwright/test";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { ANDROID } from "../../film/android";
import type { IFilm } from "../../film/film";
import { IPHONE_26 } from "../../film/iphone-26";
import { IPHONE_27 } from "../../film/iphone-27";
import { commandOf } from "./compose";
import { drawLayers, layersPage } from "./layers";
import lengths from "../../src/setup/film/lengths.json";
import { run } from "./run";
import { subtitlesOf, timelineOf } from "./timeline";
import { secondsOf, speak } from "./voice";

const FILMS = { "iphone-27": IPHONE_27, "iphone-26": IPHONE_26, android: ANDROID };
const OUT = join(import.meta.dir, "../../src/setup/film");
const LENGTHS = join(OUT, "lengths.json");

const browser = await chromium.launch();
const layers = await layersPage();

/** Makes one film, and returns how long it is, like 1:05. Players round down too. */
async function make(name: string, film: IFilm): Promise<[string, string]> {
  const folder = await mkdtemp(join(tmpdir(), "film-"));

  await mkdir(join(OUT, name), { recursive: true });

  const [spoken] = await Promise.all([
    speak(film, folder),
    drawLayers(film, folder, browser, layers),
  ]);
  const out = join(OUT, name, "film.mp4");

  await Bun.write(join(OUT, name, "words.vtt"), subtitlesOf(film, spoken));
  await run(commandOf(film, folder, timelineOf(film, spoken), out));
  // The end of the film, for the card that opens it.
  await run([
    ..."ffmpeg -v error -y -sseof -0.5 -i".split(" "),
    out,
    ..."-frames:v 1 -vf scale=720:-1 -update 1 -q:v 4".split(" "),
    join(OUT, name, "poster.jpg"),
  ]);
  await rm(folder, { recursive: true });

  const seconds = Math.floor(await secondsOf(out));

  return [name, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`];
}

const wanted = process.argv.slice(2);
const made = await Promise.all(
  Object.entries(FILMS)
    .filter(([name]) => wanted.length === 0 || wanted.includes(name))
    .map(([name, film]) => make(name, film)),
);

await browser.close();
await Bun.write(LENGTHS, JSON.stringify({ ...lengths, ...Object.fromEntries(made) }, null, 2));
