import { join } from "node:path";

import type { IFilm } from "../../film/film";
import { run } from "./run";

export async function secondsOf(file: string): Promise<number> {
  const probe = "ffprobe -v error -show_entries format=duration -of csv=p=0".split(" ");

  return Number(await new Response(Bun.spawn([...probe, file]).stdout).text());
}

/** Speaks every scene into the folder, and returns how long each one takes. */
export async function speak(film: IFilm, folder: string): Promise<number[]> {
  const lines = [...film.scenes, film.end].map(({ say }, n) => [`${folder}/${n}.wav`, say]);
  const voice = ["uv", "run", "--quiet", join(import.meta.dir, "voice.py")];

  await run(voice, JSON.stringify(Object.fromEntries(lines)));

  return Promise.all(lines.map(([file = ""]) => secondsOf(file)));
}
