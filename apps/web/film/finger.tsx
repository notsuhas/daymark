import { between, ease, MARKS, TAP, type TTap } from "./timeline";

/** Where a tap lands, when that isn't the part of the screen with the same name. */
const LANDS: Partial<Record<TTap, string>> = {
  searchDownload: "search",
  searchSet: "search",
  timeDone: "blank",
  detailsDone: "details",
  screensDone: "blank",
  preview: "preview-switch",
  crop: "crop-switch",
};

/** Seconds the finger takes to get somewhere. */
const TRAVEL = 0.7;
const EDGE = 5;

interface IBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface IAction {
  at: number;
  box: IBox;
  isTap: boolean;
  hasFrame: boolean;
}

const isTap = (name: string): name is TTap => name in TAP;

const SPOTS = [
  ...Object.entries(TAP).map(([name, at]) => ({
    at,
    on: (isTap(name) && LANDS[name]) || name,
    isTap: true,
  })),
  ...MARKS.map(({ on, from }) => ({ at: from, on, isTap: false })),
].toSorted((a, b) => a.at - b.at);

/**
 * Finds every place that gets tapped by showing each moment once, so the finger always lands on what
 * is really drawn there.
 */
export function measure(show: (time: number) => void): IAction[] {
  const stage = document.querySelector(".stage")?.getBoundingClientRect();

  if (!stage) throw new Error("The film has no stage");

  return SPOTS.map(({ at, on, isTap: taps }) => {
    show(at - 0.02);

    const found = document.querySelector(`[data-at="${on}"]`)?.getBoundingClientRect();

    if (!found?.width) throw new Error(`Nothing to tap at ${at} seconds: ${on}`);

    const { width, height } = found;

    return {
      at,
      isTap: taps,
      hasFrame: on !== "blank",
      box: { x: found.x - stage.x, y: found.y - stage.y, width, height },
    };
  });
}

/** The finger, and a frame around what it's about to tap. */
export function Finger({ time, actions }: { time: number; actions: readonly IAction[] }) {
  const taps = actions.filter((action) => action.isTap);
  const next = taps.findIndex(({ at }) => time < at + 0.35);
  const target = taps[next === -1 ? taps.length - 1 : next];
  const before = taps[(next === -1 ? taps.length : next) - 1] ?? target;
  const [first, last] = [taps[0], taps.at(-1)];

  if (!target || !before || !first || !last) return null;

  const way = (1 - Math.cos(Math.PI * travelled(time, target.at))) / 2;
  const x = mix(
    middle(before.box.x, before.box.width),
    middle(target.box.x, target.box.width),
    way,
  );
  const y = mix(
    middle(before.box.y, before.box.height),
    middle(target.box.y, target.box.height),
    way,
  );
  const press = between(time, target.at - 0.1, target.at + 0.1, 0.1);
  const ripple = ease(time, target.at, 0.5);

  return (
    <>
      {actions
        .filter(({ hasFrame }) => hasFrame)
        .map(({ at, box, isTap: taps }) => (
          <Frame
            key={at}
            time={time}
            box={box}
            from={at - (taps ? 1.1 : 0)}
            to={at + (taps ? 0 : 1.3)}
          />
        ))}
      <div
        className="finger"
        style={{
          translate: `${x}px ${y}px`,
          opacity: between(time, first.at - 1.4, last.at + 0.6),
          scale: 1 - press * 0.18,
        }}
      >
        <span style={{ scale: 1 + ripple * 0.8, opacity: time < target.at ? 0 : 1 - ripple }} />
      </div>
    </>
  );
}

function Frame(props: { time: number; box: IBox; from: number; to: number }) {
  const { time, box, from, to } = props;
  const opacity = between(time, from, to, 0.25);

  if (opacity <= 0) return null;

  return (
    <div
      className="frame"
      style={{
        opacity,
        translate: `${box.x - EDGE}px ${box.y - EDGE}px`,
        width: box.width + 2 * EDGE,
        height: box.height + 2 * EDGE,
      }}
    />
  );
}

const travelled = (time: number, at: number) =>
  Math.min(1, Math.max(0, (time - (at - TRAVEL - 0.15)) / TRAVEL));
const middle = (start: number, size: number) => start + size / 2;
const mix = (from: number, to: number, share: number) => from + (to - from) * share;
