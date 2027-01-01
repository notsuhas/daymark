import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import "../src/styles/tokens.css";
import "../src/styles/phone.css";
import "./styles/film.css";
import { SITE } from "../src/content";
import { LockScreen } from "../src/phone/lock-screen";
import { Finger, measure } from "./finger";
import { Apps, Dock } from "./icons/apps";
import { Glyph } from "./icons/glyphs";
import { Editor } from "./screens/editor";
import { Library } from "./screens/library";
import type { IScreen } from "./screens/screen";
import { Site } from "./screens/site";
import { StatusIcons } from "../src/phone/icons";
import { CAPTION_STARTS, ease, END, TAP } from "./timeline";
import { CAPTIONS, IOS } from "./words";

const RATIO = 874 / 402;
const HOME = TAP.copy + 1.4;

type TScreen = "site" | "home" | "library" | "editor" | "lock";

const SCREENS: readonly (readonly [at: number, screen: TScreen])[] = [
  [0, "site"],
  [HOME, "home"],
  [TAP.shortcuts + 0.1, "library"],
  [TAP.plus + 0.1, "editor"],
  [END, "lock"],
];

function Screen(props: IScreen & { name: TScreen }) {
  const { name, wallpaper } = props;

  switch (name) {
    case "site":
      return <Site {...props} />;
    case "home":
      return (
        <div className="home-ground home-screen">
          <div className="apps">
            <Apps />
          </div>
          <span className="home-search">
            <Glyph name="search" size={13} weight={2.6} />
            {IOS.search}
          </span>
          <Dock />
        </div>
      );
    case "library":
      return <Library />;
    case "editor":
      return <Editor {...props} />;
    case "lock":
      return (
        <div className="phone-screen lock-page">
          <img src={wallpaper} alt="" />
          <LockScreen ratio={RATIO} clock="regular" stretch={100} widgets="none" />
        </div>
      );
  }
}

/** The screen of the moment, arriving over the one before it. */
function Screens(props: IScreen) {
  const { time } = props;
  const now = SCREENS.findLastIndex(([at]) => time >= at);
  const [start, name] = SCREENS[now] ?? [0, "site"];
  const before = SCREENS[now - 1]?.[1];
  const shown = before ? ease(time, start, name === "lock" ? 0.8 : 0.4) : 1;
  const isApp = name === "library";
  const isPage = name === "editor";

  return (
    <div className="screens">
      {before && shown < 1 && (
        <div className="page">
          <Screen {...props} name={before} />
        </div>
      )}
      <div
        className="page"
        style={{
          opacity: isPage ? 1 : shown,
          scale: isApp ? 0.7 + shown * 0.3 : 1,
          translate: isPage ? `${(1 - shown) * 100}% 0` : "0 0",
          borderRadius: isApp ? (1 - shown) * 60 : 0,
        }}
      >
        <Screen {...props} name={name} />
      </div>
      {name !== "lock" && (
        <svg
          className={name === "site" || name === "home" ? "status light" : "status"}
          viewBox="0 0 402 874"
        >
          <text x={62} y={39}>
            {IOS.clock}
          </text>
          <g transform="translate(300 26.2)">
            <StatusIcons />
          </g>
          <rect x={138.4} y={14} width={125.2} height={36.7} rx={18.35} fill="#000" />
          <rect x={129} y={861} width={144} height={5} rx={2.5} />
        </svg>
      )}
    </div>
  );
}

function Caption({ time }: { time: number }) {
  const now = CAPTION_STARTS.findLastIndex(([at]) => time >= at);
  const [start, name] = CAPTION_STARTS[now] ?? [0, "intro"];
  const end = CAPTION_STARTS[now + 1]?.[0] ?? Infinity;
  const { step, text } = CAPTIONS[name];
  // The first frame is complete, because players show it before anything moves.
  const shown = Math.min(now === 0 ? 1 : ease(time, start, 0.3), 1 - ease(time, end - 0.15, 0.15));

  return (
    <div className="caption" style={{ opacity: shown }}>
      <p>{step}</p>
      <h1>{text.split("**").map((part, at) => (at % 2 ? <em key={part}>{part}</em> : part))}</h1>
    </div>
  );
}

interface IFilm extends IScreen {
  actions: ReturnType<typeof measure>;
}

function Film({ actions, ...screen }: IFilm) {
  return (
    <div className="stage">
      <div className="name">
        <svg viewBox="0 0 20 20">
          <rect x="1" y="4" width="4" height="12" rx="2" />
          <rect x="8" y="1" width="4" height="18" rx="2" fill="var(--accent)" />
          <rect x="15" y="4" width="4" height="12" rx="2" opacity="0.35" />
        </svg>
        {SITE.name}
      </div>
      <Caption time={screen.time} />
      <div className="device">
        <Screens {...screen} />
      </div>
      <Finger time={screen.time} actions={actions} />
    </div>
  );
}

const page = document.getElementById("film");
const { wallpaper = "", link = "" } = page?.dataset ?? {};

if (!page) throw new Error("The page has no place for the film");

const root = createRoot(page);
const draw = (time: number, actions: IFilm["actions"]) =>
  flushSync(() =>
    root.render(<Film time={time} wallpaper={wallpaper} link={link} actions={actions} />),
  );

draw(0, []);

const actions = measure((time) => draw(time, []));

/** Draws the film at a number of seconds, and returns something that changes with the picture. */
function show(time: number): string {
  draw(time, actions);

  return page?.innerHTML ?? "";
}

Object.assign(window, { show });
