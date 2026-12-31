import type { TDesign } from "@daymark/core";

import { tallDigits } from "./digits";
import { dateOf, digitSize, OVERSHOOT, REGULAR_HEIGHT, timeOf } from "./time";

interface IClock {
  /** Left out on the front page, where a script fills in the time. */
  now: Date | undefined;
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
  const date = now ? dateOf(now) : "";
  const time = now ? timeOf(now) : "";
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
      <text className="lock-date" x={center} y={top - 13.6} {...small}>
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

  const grow = height / REGULAR_HEIGHT;

  return (
    <text
      className="lock-time"
      transform={`translate(${center} ${top + height * (1 - OVERSHOOT)}) scale(1 ${grow})`}
      textAnchor="middle"
      fontSize={digitSize(time)}
      fontWeight={600}
    >
      {time}
    </text>
  );
}
