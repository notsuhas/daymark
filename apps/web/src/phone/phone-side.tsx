import type { CSSProperties } from "react";

/** Slices stacked from the glass to the back. Enough that no gap shows at the angle it's turned. */
const SLICES = 28;
/**
 * The front hides all but the right edge and a sliver along the bottom. One slice in nine is as wide
 * as the phone and draws the sliver. The rest are strips, because a browser keeps a full picture of
 * every slice, and 28 wide ones left Chrome on Android no memory to draw the setup panel.
 */
const WIDE_EVERY = 9;
/** An iPhone 17 is 7.95 mm thick and 71.5 mm wide, so this is a share of the phone's width. */
const THICKNESS = 11.1;
/** The side button and the camera control sit in the middle of the side, between these slices. */
const RAISED = { from: 8, to: 19 };

/** How far a slice sits inside the widest one, which rounds the edges off. */
function insetOf(depth: number): number {
  const fromEdge = Math.min(depth, 1 - depth);

  return 0.7 * Math.max(0, 1 - fromEdge / 0.16) ** 2;
}

/**
 * Light comes from the front: a bright rim, then darker towards the back. It's a layer of white or
 * black, because a brightness filter on every slice kept the graphics chip busy while it floats.
 */
function lightOf(depth: number): string {
  const light = depth < 0.08 ? 0.35 : 0.12 - depth * 0.45;

  return light > 0 ? `rgb(255 255 255 / ${light * 0.8})` : `rgb(0 0 0 / ${-light})`;
}

/** What a slice needs from its place in the stack. */
interface ISliceStyle extends CSSProperties {
  "--light": string;
}

/** The metal side of a turned phone, built from slices because CSS can't bend one surface. */
export function PhoneSide() {
  return Array.from({ length: SLICES }, (_, slice) => {
    const depth = slice / (SLICES - 1);
    const isWide = slice % WIDE_EVERY === 0;
    const inset = `${insetOf(depth)}cqw`;
    const style: ISliceStyle = {
      "--light": lightOf(depth),
      inset: isWide ? inset : `${inset} ${inset} ${inset} auto`,
      transform: `translateZ(${-depth * THICKNESS}cqw)`,
    };

    return (
      <span
        key={slice}
        className={isWide ? "phone-slice" : "phone-slice phone-slice-strip"}
        style={style}
      >
        {slice >= RAISED.from && slice <= RAISED.to && (
          <>
            <span className="phone-slice-power" />
            <span className="phone-slice-control" />
          </>
        )}
      </span>
    );
  });
}
