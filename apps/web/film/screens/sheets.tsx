import type { ReactNode } from "react";

import { Glyph, type TGlyph } from "../icons/glyphs";
import { between, ease, TAP, typed } from "../timeline";
import { IOS } from "../words";
import { ActionRow } from "./action-row";
import type { IScreen } from "./screen";

const KEYS = ["q w e r t y u i o p", "a s d f g h j k l", "z x c v b n m"];

const TRIGGERS: readonly { glyph: TGlyph; color: string }[] = [
  { glyph: "clock", color: "#ff9500" },
  { glyph: "sun", color: "#ff9500" },
  { glyph: "bed", color: "#30b0c7" },
  { glyph: "arrow", color: "#007aff" },
  { glyph: "arrow", color: "#007aff" },
  { glyph: "bubble", color: "#34c759" },
  { glyph: "wifi", color: "#007aff" },
];

/** What each search finds, the right action first. */
const FOUND = {
  download: { color: "#34c759", glyphs: ["arrowDown", "globe", "layers"] },
  set: { color: "#30b0c7", glyphs: ["flower", "flower"] },
} as const satisfies Record<string, { color: string; glyphs: readonly TGlyph[] }>;

/** Slides up from the bottom and back down. */
function Sheet(props: { open: number; className: string; children: ReactNode }) {
  const { open, className, children } = props;

  if (open <= 0) return null;

  return (
    <>
      <div className="shade" style={{ opacity: open }} />
      <div className={`sheet ${className}`} style={{ translate: `0 ${(1 - open) * 100}%` }}>
        {children}
      </div>
    </>
  );
}

function SheetSearch({ text }: { text?: string }) {
  return (
    <div className="sheet-search">
      <div className="search">
        <Glyph name="search" size={18} weight={2.4} />
        <span className={text ? "filled" : ""}>{text || IOS.search}</span>
      </div>
      <span className="round">
        <Glyph name="close" size={19} />
      </span>
    </div>
  );
}

export function TriggerSheet({ time }: { time: number }) {
  return (
    <Sheet open={between(time, TAP.automation, TAP.timeOfDay)} className="tall">
      <span className="grip" />
      <SheetSearch />
      <h3>{IOS.automation}</h3>
      {IOS.triggers.map((name, at) => (
        <ActionRow
          key={name}
          name={name}
          at={at === 0 ? "timeOfDay" : undefined}
          {...(TRIGGERS[at] ?? { glyph: "clock", color: "#888" })}
        />
      ))}
    </Sheet>
  );
}

interface IActionSheet {
  time: number;
  from: number;
  to: number;
  kind: keyof typeof FOUND;
}

/** Searches the actions for the one the step needs. */
export function ActionSheet({ time, from, to, kind }: IActionSheet) {
  const text = typed(IOS.typed[kind], time, from + 0.7);
  const { color, glyphs } = FOUND[kind];

  return (
    <Sheet open={between(time, from, to)} className="tall">
      <span className="grip" />
      <SheetSearch text={text} />
      {text.length > 3 &&
        IOS.found[kind].map((name, at) => (
          <ActionRow
            key={name}
            name={name}
            glyph={glyphs[at] ?? "layers"}
            color={color}
            at={at === 0 ? kind : undefined}
          />
        ))}
      <Keyboard />
    </Sheet>
  );
}

function Keyboard() {
  return (
    <div className="keyboard">
      {KEYS.map((keys) => (
        <div key={keys}>
          {keys.split(" ").map((key) => (
            <span key={key}>{key}</span>
          ))}
        </div>
      ))}
      <div>
        <span className="key-wide" />
        <span className="key-space" />
        <span className="key-wide" />
      </div>
    </div>
  );
}

export function WallpaperSheet({ time, wallpaper }: IScreen) {
  const [first, second] = IOS.wallpapers;

  return (
    <Sheet open={between(time, TAP.wallpaper, TAP.wallpaperDone)} className="half">
      <div className="sheet-title">
        <span className="round">
          <Glyph name="close" size={19} />
        </span>
        <b>{IOS.set[1]}</b>
        <span className="round done" data-at="wallpaperDone">
          <Glyph name="check" size={22} weight={2.4} />
        </span>
      </div>
      <div className="wallpapers">
        <div data-at="replaced">
          <img
            src={wallpaper}
            alt=""
            style={{ outlineColor: `rgb(0 122 255 / ${ease(time, TAP.replaced, 0.2)})` }}
          />
          {first}
        </div>
        <div>
          <span className="home-ground" />
          {second}
        </div>
      </div>
    </Sheet>
  );
}
