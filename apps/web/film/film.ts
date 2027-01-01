/** Seconds of a recording. */
type TPart = readonly [recording: string, from: number, to: number];
/** A second of a recording, and where the finger is then. A drag ends somewhere else. */
type TTouch = readonly [at: number, x: number, y: number, toX?: number, toY?: number];

interface IScene {
  /** What the voice says. The scene takes as long as that does. */
  say: string;
  /** The few words above the phone. */
  text: string;
  parts: readonly TPart[];
}

/** A screen recording of a real setup, cut to what matters, with a voice that explains each step. */
export interface IFilm {
  phone: "iphone" | "android";
  /** The size that the touches are measured on. */
  screen: { width: number; height: number };
  touches: Readonly<Record<string, readonly TTouch[]>>;
  scenes: readonly IScene[];
  end: Omit<IScene, "parts">;
}

/** Both iPhone films start on the site, in the same recording. */
export const COPY_TOUCHES: readonly TTouch[] = [
  [1.9, 201, 700, 201, 140],
  [4.6, 201, 700, 201, 140],
  [11.15, 301, 576],
];
