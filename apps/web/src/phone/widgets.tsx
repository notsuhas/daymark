interface IWidgets {
  now: Date;
  /** The row's place in points. Every widget is as tall as the row. */
  top: number;
  height: number;
  width: number;
}

const HALF_HOUR = 30 * 60_000;
/** From Apple's sizes: a wide widget takes two places in a row of four. */
const PLACE = 90 / 72;
const RING = { radius: 26, stroke: 5.4 };

/** Three widgets as iOS draws them: an upcoming event, the weather and the battery. */
export function Widgets({ now, top, height, width }: IWidgets) {
  const scale = height / 72;
  const left = (width - (3 * PLACE + 1) * height) / 2;

  return (
    <g transform={`translate(${left} ${top}) scale(${scale})`}>
      <NextEvent now={now} />
      <g transform={`translate(${2 * PLACE * 72 + 36} 36)`}>
        <Weather />
      </g>
      <g transform={`translate(${3 * PLACE * 72 + 36} 36)`}>
        <Battery />
      </g>
    </g>
  );
}

function NextEvent({ now }: { now: Date }) {
  const start = new Date(now);

  start.setDate(now.getDate() + 1);
  start.setHours(9, 30, 0, 0);

  const day = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(1, "day");
  const weekday = start.toLocaleDateString(undefined, { weekday: "long" });
  const hours = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

  return (
    <g fontSize={16}>
      <rect x={1} y={9} width={3.5} height={54} rx={1.75} />
      <text x={12} y={22} fontWeight={600}>
        {day.charAt(0).toLocaleUpperCase() + day.slice(1)}
      </text>
      <text x={12} y={42} fontWeight={500} opacity={0.75}>
        {weekday}
      </text>
      <text x={12} y={62} fontWeight={500} opacity={0.75}>
        {hours.formatRange(start, new Date(start.getTime() + HALF_HOUR))}
      </text>
    </g>
  );
}

/** The part of a ring from one angle to another, in turns clockwise from the top. */
function arc(from: number, to: number): string {
  const point = (turn: number) => {
    const angle = turn * 2 * Math.PI;

    return `${RING.radius * Math.sin(angle)} ${-RING.radius * Math.cos(angle)}`;
  };

  return `M${point(from)}A${RING.radius} ${RING.radius} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to)}`;
}

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: RING.stroke,
  strokeLinecap: "round",
} as const;

function Weather() {
  const centered = { textAnchor: "middle", fontWeight: 600 } as const;

  return (
    <>
      <path {...line} d={arc(-0.375, 0.375)} opacity={0.35} />
      <path {...line} d={arc(-0.375, 0.12)} />
      <text {...centered} x={2} y={7} fontSize={20} fontWeight={500}>
        {"21°"}
      </text>
      <text {...centered} x={-8} y={26} fontSize={10}>
        {16}
      </text>
      <text {...centered} x={8.5} y={26} fontSize={10}>
        {24}
      </text>
    </>
  );
}

function Battery() {
  return (
    <>
      <circle {...line} r={RING.radius} opacity={0.35} />
      <path {...line} d={arc(0, 0.82)} />
      <path
        transform="scale(.82)"
        d="M-6.5-15h13a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4h-13a4 4 0 0 1-4-4v-22a4 4 0 0 1 4-4Zm.3 2.4a1.9 1.9 0 0 0-1.9 1.9v21.4c0 1 .9 1.9 1.9 1.9h12.4c1 0 1.9-.9 1.9-1.9v-21.4c0-1-.9-1.9-1.9-1.9h-2.2a1.6 1.6 0 0 1-1.5 1.1h-5a1.6 1.6 0 0 1-1.5-1.1Z"
        fillRule="evenodd"
      />
    </>
  );
}
