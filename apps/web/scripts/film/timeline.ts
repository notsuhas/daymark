import type { IFilm } from "../../film/film";

/** Seconds of quiet before and after what the voice says. */
export const BREATH = 0.2;
const PAUSE = 0.3;
/** A recording never plays faster than this, or taps are hard to follow. */
const FASTEST = 1.8;
/** Seconds the lock screen stays at the end, or longer if the voice needs it. */
const STAY = 4;

export interface ITouch {
  at: number;
  from: readonly [x: number, y: number];
  to: readonly [x: number, y: number];
}

/** When each scene starts and how fast it plays, and where the finger touches, in seconds. */
export function timelineOf(film: IFilm, spoken: readonly number[]) {
  const scenes: { start: number; speed: number; hold: number }[] = [];
  const touches: ITouch[] = [];
  let now = 0;

  for (const [n, { parts }] of film.scenes.entries()) {
    const recorded = parts.reduce((sum, [, from, to]) => sum + to - from, 0);
    const wanted = BREATH + (spoken[n] ?? 0) + PAUSE;
    const speed = Math.min(FASTEST, Math.max(1, recorded / wanted));
    // In whole milliseconds, because ffmpeg can't read something like 9e-16.
    const hold = Math.max(0, Math.round((wanted - recorded / speed) * 1000) / 1000);

    scenes.push({ start: now, speed, hold });

    for (const [recording, from, to] of parts) {
      for (const [at, x, y, toX = x, toY = y] of film.touches[recording] ?? [])
        if (at >= from && at < to)
          touches.push({ at: now + (at - from) / speed, from: [x, y], to: [toX, toY] });

      now += (to - from) / speed;
    }

    now += hold;
  }

  return {
    scenes,
    touches,
    end: now,
    length: now + Math.max(STAY, BREATH + (spoken.at(-1) ?? 0) + 1),
  };
}

export type TTimeline = ReturnType<typeof timelineOf>;

/** Subtitles, for watching without sound. */
export function subtitlesOf(film: IFilm, spoken: readonly number[]): string {
  const { scenes, end } = timelineOf(film, spoken);
  const clock = (seconds: number) => new Date(seconds * 1000).toISOString().slice(11, 23);
  const cues = [...film.scenes, film.end].map(({ say }, n) => {
    const start = scenes[n]?.start ?? end;

    return `${clock(start)} --> ${clock(start + BREATH + (spoken[n] ?? 0) + PAUSE - 0.05)}\n${say}\n`;
  });

  return ["WEBVTT\n", ...cues].join("\n");
}
