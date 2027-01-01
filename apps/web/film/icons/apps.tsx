import type { ReactNode } from "react";

import { IOS } from "../words";
import { Glyph, type TGlyph } from "./glyphs";

type TApp = keyof typeof IOS.apps;

const PETALS = [
  "#f7a51b",
  "#f0562e",
  "#d5408f",
  "#8d62c5",
  "#4787d8",
  "#3fb0a4",
  "#7cba3f",
  "#d9ca2b",
];
const HOURS = Array.from({ length: 12 }, (_, hour) => hour * 30);

const GROUNDS: Record<TApp, string> = {
  calendar: "#fff",
  photos: "#fff",
  maps: "linear-gradient(120deg, #b9e3a4 45%, #f6f0dd 45%)",
  clock: "#0b0b0c",
  weather: "linear-gradient(#1d6fd8, #6cb8f4)",
  notes: "linear-gradient(#fbd144 24%, #fff 24%)",
  reminders: "#fff",
  shortcuts: "linear-gradient(135deg, #3b3a7a, #1d1b45)",
  settings: "linear-gradient(#a9abb1, #6d6f76)",
  mail: "linear-gradient(#1d8bf8, #4fc3fb)",
};

/** Simple drawings of the apps around Shortcuts, each on a 60 point square. */
const DRAWINGS: Record<TApp, ReactNode> = {
  calendar: (
    <>
      <text x={30} y={17} fontSize={10.5} fontWeight={700} fill="#f0402f" textAnchor="middle">
        {IOS.weekday}
      </text>
      <text x={30} y={47} fontSize={32} fontWeight={400} fill="#111" textAnchor="middle">
        {15}
      </text>
    </>
  ),
  photos: PETALS.map((color, at) => (
    <rect
      key={color}
      x={24.5}
      y={8}
      width={11}
      height={20}
      rx={5.5}
      fill={color}
      opacity={0.85}
      transform={`rotate(${at * 45} 30 30)`}
    />
  )),
  maps: (
    <>
      <path d="M-4 42 64 20M22-4l16 68" stroke="#fff" strokeWidth={7} />
      <path d="M-4 42 64 20" stroke="#f8c93e" strokeWidth={4} />
      <circle cx={31} cy={31} r={14} fill="#2a7df4" stroke="#fff" strokeWidth={2.5} />
      <path d="m31 22 6.5 15L31 34l-6.5 3Z" fill="#fff" />
    </>
  ),
  clock: (
    <>
      <circle cx={30} cy={30} r={24} fill="#fff" />
      {HOURS.map((turn) => (
        <path
          key={turn}
          d="M30 9v3.5"
          stroke="#333"
          strokeWidth={1.6}
          transform={`rotate(${turn} 30 30)`}
        />
      ))}
      <path d="M30 31 19 23M30 31l9-13" stroke="#111" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M30 35V13" stroke="#f79a1c" strokeWidth={1.2} />
    </>
  ),
  weather: (
    <>
      <circle cx={23} cy={24} r={10} fill="#ffd33c" />
      <path d="M21 44a8 8 0 0 1 .6-16 11 11 0 0 1 20.7 2.5A7 7 0 0 1 43 44Z" fill="#fff" />
    </>
  ),
  notes: <path d="M9 28h42M9 38h42M9 48h42" stroke="#c9c9ce" strokeWidth={1.6} />,
  reminders: ["#2a7df4", "#f0402f", "#f79a1c"].map((color, at) => (
    <g key={color} transform={`translate(0 ${15 + at * 15})`}>
      <circle cx={14} r={4} fill={color} />
      <path d="M24 0h26" stroke="#c9c9ce" strokeWidth={1.8} />
    </g>
  )),
  shortcuts: (
    <>
      <rect
        x={15}
        y={21}
        width={26}
        height={26}
        rx={7}
        fill="#35b9f1"
        transform="rotate(45 28 34)"
        opacity={0.95}
      />
      <rect
        x={18}
        y={12}
        width={26}
        height={26}
        rx={7}
        fill="#f2557f"
        transform="rotate(45 31 25)"
        opacity={0.9}
      />
    </>
  ),
  settings: (
    <g fill="none" stroke="#f1f1f4">
      <circle cx={30} cy={30} r={17} strokeWidth={4} />
      <circle cx={30} cy={30} r={21} strokeWidth={4} strokeDasharray="3.3 3.3" />
      <circle cx={30} cy={30} r={5} strokeWidth={3} />
      <path d="M30 25V13M25.7 32.5 15.3 38.5M34.3 32.5l10.4 6" strokeWidth={3} />
    </g>
  ),
  mail: (
    <>
      <rect x={10} y={17} width={40} height={27} rx={5} fill="#fff" />
      <path d="m12 20 15.5 13a4 4 0 0 0 5 0L48 20" fill="none" stroke="#3aa5f9" strokeWidth={2} />
    </>
  ),
};

/** What sits in the dock, without a name under it. */
const DOCK: readonly { glyph: TGlyph; ground: string }[] = [
  { glyph: "phone", ground: "linear-gradient(#6be36f, #22b53a)" },
  { glyph: "globe", ground: "linear-gradient(#36b6fa, #1a6bf0)" },
  { glyph: "bubble", ground: "linear-gradient(#6be36f, #22b53a)" },
  { glyph: "note", ground: "linear-gradient(#fc5c72, #f4233f)" },
];

export function Apps() {
  return Object.entries(IOS.apps).map(([app, name]) => {
    const id = Object.keys(DRAWINGS).find((known): known is TApp => known === app);

    return (
      <div key={app} className="app" data-at={app === "shortcuts" ? "shortcuts" : undefined}>
        <span className="app-icon" style={{ background: id && GROUNDS[id] }}>
          <svg viewBox="0 0 60 60">{id && DRAWINGS[id]}</svg>
        </span>
        {name}
      </div>
    );
  });
}

export function Dock() {
  return (
    <div className="dock">
      {DOCK.map(({ glyph, ground }) => (
        <span key={glyph} className="app-icon" style={{ background: ground }}>
          <Glyph name={glyph} size={38} weight={1.6} />
        </span>
      ))}
    </div>
  );
}
