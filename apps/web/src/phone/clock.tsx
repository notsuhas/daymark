import type { TDesign } from "@daymark/core";

import { tallDigits } from "./digits";

/** How tall a digit is next to its font size, in the iOS system font and most others. */
const DIGIT_HEIGHT = 0.705;
/** Round digits reach past the flat ones by this share. */
const OVERSHOOT = 0.018;
/** The digits before any stretching, in points on a 402 x 874 point screen. */
const REGULAR_HEIGHT = 89;

interface IClock {
  now: Date;
  clock: TDesign["clock"];
  stretch: number;
  /** The digits' top and bottom, in points. */
  top: number;
  bottom: number;
  center: number;
}

/** The date, and the time below it or beside it. */
export function Clock(props: IClock) {
  const { now, clock, stretch, top, bottom, center } = props;
  const date = now
    .toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })
    .replaceAll(/[,،]/g, "");
  const time = timeOf(now);
  const small = { fontSize: 22, fontWeight: 600, textAnchor: "middle" } as const;

  if (clock === "small") {
    return (
      <text x={center} y={bottom} {...small}>
        <tspan fontWeight={700}>{time}</tspan>
        <tspan dx={22}>{date}</tspan>
      </text>
    );
  }

  const height = bottom - top;

  return (
    <>
      <text x={center} y={top - 13.6} {...small}>
        {date}
      </text>
      <Digits
        time={time}
        pull={clock === "tall" ? stretch / 100 : 0}
        top={top}
        height={height}
        center={center}
      />
    </>
  );
}

interface IDigits {
  time: string;
  pull: number;
  top: number;
  height: number;
  center: number;
}

function Digits({ time, pull, top, height, center }: IDigits) {
  const tall = pull > 0 ? tallDigits(time, pull, height) : undefined;

  if (tall) {
    return (
      <g className="lock-time" transform={`translate(${center} ${top})`} fill="none">
        {tall.glyphs.map(({ x, strokes, solids }) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d={strokes} stroke="currentColor" strokeWidth={tall.stroke} />
            <path d={solids} fill="currentColor" />
          </g>
        ))}
      </g>
    );
  }

  // Digits of other scripts often reach higher than 0 to 9 do.
  const share = /[0-9]/.test(time) ? 1 : 0.86;
  const flat = REGULAR_HEIGHT * (1 - OVERSHOOT * 2) * share;
  const grow = height / REGULAR_HEIGHT;

  return (
    <text
      className="lock-time"
      transform={`translate(${center} ${top + height * (1 - OVERSHOOT)}) scale(1 ${grow})`}
      textAnchor="middle"
      fontSize={flat / DIGIT_HEIGHT}
      fontWeight={600}
    >
      {time}
    </text>
  );
}

/** The time without AM or PM, which iOS leaves out. */
function timeOf(now: Date): string {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" })
    .formatToParts(now)
    .filter(({ type }) => type !== "dayPeriod")
    .map(({ value }) => value)
    .join("")
    .trim();
}
