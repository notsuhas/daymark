import { useState } from "react";

import { dateOf, timeOf } from "./clock/time";

/** The drawing is this wide, in the density-independent pixels that Android measures in. */
const WIDTH = 402;
/** The baselines of the time and the date, as shares of the height. The dots start at 0.3. */
const CLOCK = { time: 0.185, date: 0.23 };

/** An Android lock screen. Brands differ, so this is a plain one, in the space the dots leave free. */
export function AndroidLock({ ratio }: { ratio: number }) {
  const [now] = useState(() => new Date());
  const height = WIDTH * ratio;

  return (
    <div className="lock lock-android" aria-hidden="true">
      <svg viewBox={`0 0 ${WIDTH} ${height}`}>
        <circle cx={WIDTH / 2} cy={28} r={10} fill="#000" />
        <g transform="translate(324 21.5)">
          <path d="M8.5 13 .4 3.6a12.4 12.4 0 0 1 16.2 0Z" />
          <path d="M35 .6V12a1 1 0 0 1-1 1H22.6Z" />
          <path d="M42.5 0h3v1.3h1.3c.7 0 1.2.5 1.2 1.2v9.3c0 .7-.5 1.2-1.2 1.2h-5.6c-.7 0-1.2-.5-1.2-1.2V2.5c0-.7.5-1.2 1.2-1.2h1.3Z" />
        </g>
        <g textAnchor="middle" transform={`translate(${WIDTH / 2} 0)`}>
          <text className="lock-time" y={height * CLOCK.time} fontSize={98} fontWeight={500}>
            {timeOf(now)}
          </text>
          <text y={height * CLOCK.date} fontSize={19} fontWeight={500}>
            {dateOf(now)}
          </text>
        </g>
        <rect x={(WIDTH - 108) / 2} y={height - 12} width={108} height={4} rx={2} />
      </svg>
      <span className="lock-shortcut lock-call">
        <svg viewBox="0 0 24 24">
          <path d="M4.6 3h3.3c.5 0 .9.3 1 .8l.8 3.5c.1.4 0 .8-.3 1L7.3 10.4a14 14 0 0 0 6.3 6.3l2.1-2.1c.3-.3.7-.4 1-.3l3.5.8c.5.1.8.5.8 1v3.3c0 .9-.7 1.6-1.6 1.6C10.9 21 3 13.1 3 4.6 3 3.7 3.7 3 4.6 3Z" />
        </svg>
      </span>
      <span className="lock-shortcut lock-photo">
        <svg viewBox="0 0 24 24">
          <path
            d="M9.3 4h5.4c.5 0 1 .3 1.3.7L17.2 6.5H19.5A2.5 2.5 0 0 1 22 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5V9a2.5 2.5 0 0 1 2.5-2.5h2.3L8 4.7c.3-.4.8-.7 1.3-.7ZM12 8.8a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4Z"
            fillRule="evenodd"
          />
        </svg>
      </span>
    </div>
  );
}
