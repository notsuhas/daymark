import type { IBox } from "./grid-box";

/** A place that the middle of the grid sticks to while it's dragged. */
interface IStop {
  axis: "x" | "y";
  /** Where its line goes, as a share of the screen. */
  at: number;
  /** The `dx` or `dy` that puts the grid there. */
  value: number;
  kind: "center" | "start";
}

/** How close a drag has to get, in percent of the screen. It's about 5 pixels each way. */
const REACH = { x: 1.6, y: 0.8 };
const MIDDLE = 0.5;
/** Closer than this, two places are the same. Marks sit on whole pixels, so none is exact. */
const SAME = 0.003;

const middleOf = (box: IBox) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 });

/** The middle of the screen, and where the grid is before anyone moves it. */
export function stopsFor(unmoved: IBox): IStop[] {
  const { y } = middleOf(unmoved);
  const stops: IStop[] = [
    { axis: "x", at: MIDDLE, value: 0, kind: "center" },
    { axis: "y", at: MIDDLE, value: (MIDDLE - y) * 100, kind: "center" },
  ];

  if (Math.abs(y - MIDDLE) > SAME) stops.push({ axis: "y", at: y, value: 0, kind: "start" });

  return stops;
}

export function snap(value: number, axis: IStop["axis"], stops: readonly IStop[]): number {
  const distance = (stop: IStop) => Math.abs(stop.value - value);
  const [nearest] = stops
    .filter((stop) => stop.axis === axis && distance(stop) <= REACH[axis])
    .toSorted((a, b) => distance(a) - distance(b));

  return nearest?.value ?? value;
}

/** The stops that the grid is on now. */
export function reached(box: IBox, stops: readonly IStop[]): IStop[] {
  const middle = middleOf(box);

  return stops.filter(({ axis, at }) => Math.abs(middle[axis] - at) <= SAME);
}
