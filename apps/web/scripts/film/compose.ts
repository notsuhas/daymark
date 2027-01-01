import { join } from "node:path";

import type { IFilm } from "../../film/film";
import { PHONES, type IPhone } from "../../film/phones";
import { Graph } from "./graph";
import { BREATH, type ITouch, type TTimeline } from "./timeline";

const RECORDINGS = join(import.meta.dir, "../../film/recordings");
/** The layers are 720 by 1280 and the films 1080 by 1920. */
export const SCALE = 1.5;
const TITLE_TOP = 96;
const FINGER = 52;
/** Seconds the finger shows before and after it touches. */
const [BEFORE, AFTER] = [0.35, 0.3];
/** Seconds the lock screen takes to appear at the end. */
const APPEAR = 0.6;
const ENCODED = [
  "-c:v libx264 -preset slower -crf 23 -tune animation -movflags +faststart",
  "-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709",
  "-c:a aac -b:a 80k -ac 1 -ar 44100",
].flatMap((options) => options.split(" "));

const sizeOf = ({ width, height }: IPhone["screen"]) =>
  [width, height].map((side) => Math.ceil((side * SCALE) / 2) * 2);
const cornerOf = ({ x, y }: IPhone["screen"]) => [x, y].map((side) => Math.round(side * SCALE));

/** The recordings one after another, and the lock screen appearing at the end. */
function addRecordings(graph: Graph, film: IFilm, folder: string, timeline: TTimeline): void {
  const { screen } = PHONES[film.phone];
  const size = sizeOf(screen).join(":");
  const corner = cornerOf(screen).join(":");
  const names: string[] = [];

  for (const [n, { parts }] of film.scenes.entries()) {
    const { speed = 1, hold = 0 } = timeline.scenes[n] ?? {};

    for (const [at, [recording, from, to]] of parts.entries()) {
      const file = `${RECORDINGS}/${recording}.mp4`;
      const input = graph.read("-ss", String(from), "-to", String(to), "-i", file);
      const wait = at === parts.length - 1 ? `,tpad=stop_mode=clone:stop_duration=${hold}` : "";

      names.push(`[part${input}]`);
      graph.steps.push(
        `[${input}:v]setpts=(PTS-STARTPTS)/${speed},fps=30,scale=${size},setsar=1${wait}[part${input}]`,
      );
    }
  }

  const rest = timeline.length - timeline.end;
  const isAndroid = film.phone === "android";
  const last = graph.still(
    isAndroid ? `${RECORDINGS}/android-lock.jpg` : `${folder}/end.png`,
    rest,
  );

  graph.steps.push(
    `${names.join("")}concat=n=${names.length},tpad=stop_mode=clone:stop_duration=${rest},pad=1080:1920:${corner}[video]`,
    `[${last}]scale=${size},setsar=1,format=rgba,fade=in:d=${APPEAR}:alpha=1,setpts=PTS+${timeline.end}/TB[end]`,
  );
  graph.start("video");
  graph.over("end", corner);
}

function addFinger(graph: Graph, film: IFilm, folder: string, touches: readonly ITouch[]): void {
  const { screen } = PHONES[film.phone];
  const [left = 0, top = 0] = cornerOf(screen);
  const [width = 0, height = 0] = sizeOf(screen);
  const pixelOf = (start: number, share: number, all: number) =>
    start + share * all - (FINGER * SCALE) / 2;

  for (const [n, { at, from, to }] of touches.entries()) {
    const start = Math.max(0, at - BEFORE);
    const isDrag = from[1] !== to[1];
    const seconds = at - start + AFTER + (isDrag ? 0.3 : 0);
    const input = graph.still(`${folder}/finger.png`, seconds);
    const x = pixelOf(left, from[0] / film.screen.width, width);
    const y = pixelOf(top, from[1] / film.screen.height, height);
    const moved = ((to[1] - from[1]) / film.screen.height) * height;

    graph.steps.push(
      `[${input}]format=rgba,fade=in:d=0.15:alpha=1,fade=out:st=${seconds - 0.2}:d=0.2:alpha=1,setpts=PTS+${start}/TB[touch${n}]`,
    );
    graph.over(`touch${n}`, `x=${x}:y='${y}+${moved}*clip((t-${at})/0.45,0,1)'`);
  }
}

function addTitles(graph: Graph, folder: string, { scenes, end, length }: TTimeline): void {
  const starts = [...scenes.map(({ start }) => start), end];

  for (const [n, start] of starts.entries()) {
    const seconds = (starts[n + 1] ?? length) - start;
    const input = graph.still(`${folder}/title-${n}.png`, seconds);
    // The first frame is complete, because players show it before anything moves.
    const appear = n === 0 ? "" : "fade=in:d=0.25:alpha=1,";
    const leave = n === starts.length - 1 ? "" : `fade=out:st=${seconds - 0.15}:d=0.15:alpha=1,`;

    graph.steps.push(`[${input}]format=rgba,${appear}${leave}setpts=PTS+${start}/TB[title${n}]`);
    graph.over(`title${n}`, `0:${TITLE_TOP * SCALE}`);
  }
}

function addVoice(graph: Graph, folder: string, { scenes, end }: TTimeline): void {
  const starts = [...scenes.map(({ start }) => start), end];

  for (const [n, start] of starts.entries()) {
    const input = graph.read("-i", `${folder}/${n}.wav`);

    graph.steps.push(`[${input}]adelay=${Math.round((start + BREATH) * 1000)}[line${n}]`);
  }

  const lines = starts.map((_, n) => `[line${n}]`).join("");

  graph.steps.push(
    `${lines}amix=inputs=${starts.length}:normalize=0,loudnorm=I=-16:TP=-1.5,apad[voice]`,
  );
}

/** ffmpeg's command for a whole film. The folder has the layers and the voice. */
export function commandOf(film: IFilm, folder: string, timeline: TTimeline, out: string): string[] {
  const graph = new Graph();

  addRecordings(graph, film, folder, timeline);
  addFinger(graph, film, folder, timeline.touches);
  graph.over(`${graph.still(`${folder}/stage.png`, timeline.length)}:v`, "0:0");
  addTitles(graph, folder, timeline);
  addVoice(graph, folder, timeline);

  return [
    ..."ffmpeg -v error -y".split(" "),
    ...graph.inputs.flat(),
    "-filter_complex",
    graph.steps.join(";"),
    "-map",
    `[${graph.top}]`,
    ..."-map [voice] -t".split(" "),
    String(timeline.length),
    ...ENCODED,
    out,
  ];
}
