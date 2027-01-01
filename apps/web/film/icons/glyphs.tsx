/** Line symbols in the style of iOS, on a 24 point square. */
const LINES = {
  back: "M14.5 5 8 12l6.5 7",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7",
  plus: "M12 4v16M4 12h16",
  search: "M16.2 16.2 21 21M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z",
  down: "M7 10l5 5 5-5",
  next: "M10 7l5 5-5 5",
  undo: "M8.5 5 4 9.5 8.5 14M4.5 9.5H15a4.8 4.8 0 0 1 0 9.6h-3.5",
  redo: "M15.5 5 20 9.5 15.5 14M19.5 9.5H9a4.8 4.8 0 0 0 0 9.6h3.5",
  info: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18ZM12 11v5.5M12 7.6v.1",
  share: "M12 15V3.5M8 7l4-4 4 4M8 10.5H5.5v10h13v-10H16",
  clock: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18ZM12 7v5.3l3.2 2",
  copy: "M9 9h10.5v10.5H9ZM15 9V4.5H4.5V15H9",
  globe:
    "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18ZM3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18",
  sun: "M12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  script: "M12 3.5 16 9l-4 5-4-5ZM8 9l4 11.5L16 9",
  controls: "M8 4.5h8a3 3 0 0 1 0 6H8a3 3 0 0 1 0-6ZM8 13.5h8a3 3 0 0 1 0 6H8a3 3 0 0 1 0-6Z",
  wifi: "M3 9.5a13 13 0 0 1 18 0M6.3 13a8.3 8.3 0 0 1 11.4 0M9.5 16.4a3.7 3.7 0 0 1 5 0M12 19.3v.1",
  bed: "M3.5 6v12M3.5 15h17v3M20.5 15v-2.5a3 3 0 0 0-3-3H10V15M6.8 12.2v.1",
  arrowOut: "M7 17 17 7M9 7h8v8",
  arrowDown: "M12 4.5v14M6 13l6 6 6-6",
  layers: "M12 4 20 8.5 12 13 4 8.5ZM4.5 12.5 12 16.7l7.5-4.2M4.5 16.3 12 20.5l7.5-4.2",
  flower:
    "M12 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM12 4c3.5 0 3.5 16 0 16s-3.5-16 0-16ZM5 8c1.8-3 15.7 5 14 8s-15.7-5-14-8ZM19 8c-1.7-3-15.7 5-14 8s15.7-5 14-8Z",
  gear: "M12 15.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM10.3 3.5h3.4l.6 2.4 1.7 1 2.4-.7 1.7 3-1.8 1.7v2.2l1.8 1.7-1.7 3-2.4-.7-1.7 1-.6 2.4h-3.4l-.6-2.4-1.7-1-2.4.7-1.7-3 1.8-1.7v-2.2L3.9 9.2l1.7-3 2.4.7 1.7-1Z",
} as const;

const SOLIDS = {
  play: "M7 4.2v15.6c0 .8.9 1.3 1.6.9l12.3-7.8a1 1 0 0 0 0-1.8L8.6 3.3C7.9 2.9 7 3.4 7 4.2Z",
  mic: "M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15ZM5.5 11.5h1.7a4.8 4.8 0 0 0 9.6 0h1.7a6.5 6.5 0 0 1-5.6 6.4v3.1h-1.8v-3.1a6.5 6.5 0 0 1-5.6-6.4Z",
  bubble:
    "M12 3.5c5.2 0 9.3 3.5 9.3 7.8s-4.1 7.8-9.3 7.8c-.9 0-1.8-.1-2.7-.3-1.3 1.1-3 1.7-4.7 1.7.9-.9 1.5-2 1.6-3.2-2.2-1.4-3.5-3.6-3.5-6 0-4.3 4.1-7.8 9.3-7.8Z",
  note: "M9 5.7v9.9a3 3 0 1 0 1.7 2.7V9l7-1.5v6.1a3 3 0 1 0 1.7 2.7V4.3c0-.6-.5-1-1.1-.9L10 5.1c-.6.1-1 .3-1 .6Z",
  arrow: "M20.5 3.5 3.7 10.3c-.8.3-.7 1.4.1 1.6l6.9 1.4 1.4 6.9c.2.8 1.3.9 1.6.1Z",
  phone:
    "M7 3.3c.7-.5 1.7-.3 2.2.4l1.9 2.9c.4.7.3 1.6-.3 2.1l-1.2 1.1c.9 1.9 2.7 3.7 4.6 4.6l1.1-1.2c.5-.6 1.4-.7 2.1-.3l2.9 1.9c.7.5.9 1.5.4 2.2-1 1.7-2.5 2.8-4.3 2.7C10.5 19.5 4.5 13.5 4.3 7.6 4.2 5.8 5.3 4.3 7 3.3Z",
  lock: "M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10c1.1 0 2 .9 2 2v6.5c0 1.1-.9 2-2 2h-9a2 2 0 0 1-2-2V12c0-1.1.9-2 2-2Zm1.9 0h5.2V7.5a2.6 2.6 0 0 0-5.2 0Z",
  dots: "M5 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM12 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM19 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z",
} as const;

export type TGlyph = keyof typeof LINES | keyof typeof SOLIDS;

const isLine = (name: TGlyph): name is keyof typeof LINES => name in LINES;

export function Glyph(props: { name: TGlyph; size?: number; weight?: number }) {
  const { name, size = 20, weight = 2 } = props;
  const line = isLine(name);

  return (
    <svg
      className="glyph"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={line ? "none" : "currentColor"}
      stroke={line ? "currentColor" : "none"}
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={isLine(name) ? LINES[name] : SOLIDS[name]} />
    </svg>
  );
}

/** A symbol on a small colored square, as in front of every action in Shortcuts. */
export function Badge(props: { name: TGlyph; color: string; isRound?: boolean }) {
  const { name, color, isRound = false } = props;

  return (
    <span className="badge" style={{ background: color, borderRadius: isRound ? "50%" : 6 }}>
      <Glyph
        name={name}
        size={name === "flower" ? 18 : 15}
        weight={name === "flower" ? 1.5 : 2.4}
      />
    </span>
  );
}
