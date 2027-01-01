import { Badge, Glyph, type TGlyph } from "../icons/glyphs";
import { between, ease, TAP } from "../timeline";
import { IOS } from "../words";
import { ActionRow } from "./action-row";
import { DownloadCard, TimeCard, WallpaperCard } from "./cards";
import type { IScreen } from "./screen";
import { ActionSheet, TriggerSheet, WallpaperSheet } from "./sheets";

const SUGGESTIONS: readonly { glyph: TGlyph; color: string }[] = [
  { glyph: "bubble", color: "#34c759" },
  { glyph: "arrowOut", color: "#5e5ce6" },
  { glyph: "note", color: "#ff2d55" },
];
const CATEGORIES: readonly TGlyph[] = ["clock", "script", "controls"];

/** The editor of one shortcut, from empty to finished. */
export function Editor(props: IScreen) {
  const { time } = props;

  return (
    <div className="ios">
      <EditorBar time={time} />
      {time < TAP.edit + 0.3 && <Prompt time={time} />}
      {time >= TAP.edit && time < TAP.timeOfDay && (
        <p className="empty" style={{ opacity: ease(time, TAP.edit) }}>
          {IOS.empty}
        </p>
      )}
      {time >= TAP.timeOfDay && (
        <div className="cards">
          <TimeCard time={time} />
          {time >= TAP.download && <DownloadCard {...props} />}
          {time >= TAP.set && <WallpaperCard time={time} />}
        </div>
      )}
      {time >= TAP.edit && time < TAP.timeOfDay && <Drawer time={time} />}
      {time >= TAP.timeOfDay && <Toolbar time={time} />}
      <span className="blank" data-at="blank" />
      <TriggerSheet time={time} />
      <ActionSheet time={time} from={TAP.searchDownload} to={TAP.download} kind="download" />
      <ActionSheet time={time} from={TAP.searchSet} to={TAP.set} kind="set" />
      <WallpaperSheet {...props} />
    </div>
  );
}

function EditorBar({ time }: { time: number }) {
  const title =
    time >= TAP.set
      ? { badge: <Badge name="flower" color="#30b0c7" />, name: IOS.found.set[0] }
      : time >= TAP.download
        ? { badge: <Badge name="arrowDown" color="#34c759" />, name: IOS.found.download[0] }
        : { badge: <Badge name="layers" color="#34c759" />, name: IOS.untitled };

  return (
    <div className="bar">
      <span className="round">
        <Glyph name="back" />
      </span>
      <b>
        {title.badge}
        {title.name}
        <span className="more">
          <Glyph name="down" size={13} weight={3} />
        </span>
      </b>
      {time < TAP.edit ? (
        <span className="round wide" data-at="edit">
          {IOS.edit}
        </span>
      ) : (
        <span className="round">
          <Glyph name="gear" size={23} weight={1.8} />
        </span>
      )}
    </div>
  );
}

function Prompt({ time }: { time: number }) {
  return (
    <div style={{ opacity: 1 - ease(time, TAP.edit, 0.25) }}>
      <div className="question">
        <b>{IOS.question}</b>
        <span>{IOS.example}</span>
      </div>
      <p className="describe">{IOS.describe}</p>
    </div>
  );
}

function Drawer({ time }: { time: number }) {
  return (
    <div className="drawer" style={{ translate: `0 ${(1 - ease(time, TAP.edit, 0.45)) * 110}%` }}>
      <span className="grip" />
      <SearchField />
      <div className="pills">
        {IOS.categories.map((name, at) => (
          <span key={name} data-at={at === 0 ? "automation" : undefined}>
            <Glyph name={CATEGORIES[at] ?? "clock"} size={18} />
            {name}
          </span>
        ))}
      </div>
      {IOS.suggestions.map((name, at) => (
        <ActionRow
          key={name}
          name={name}
          {...(SUGGESTIONS[at] ?? { glyph: "clock", color: "#888" })}
        />
      ))}
    </div>
  );
}

function SearchField() {
  return (
    <div className="search" data-at="search">
      <Glyph name="search" size={18} weight={2.4} />
      <span>{IOS.search}</span>
      <Glyph name="mic" />
    </div>
  );
}

function Toolbar({ time }: { time: number }) {
  const isHidden =
    between(time, TAP.searchDownload, TAP.download) + between(time, TAP.searchSet, TAP.set);

  return (
    <div className="toolbar" style={{ opacity: 1 - isHidden }}>
      <span className="grip" />
      <SearchField />
      <div className="tools">
        <Glyph name="undo" size={22} />
        <span className="off">
          <Glyph name="redo" size={22} />
        </span>
        <Glyph name="info" size={23} weight={1.8} />
        <Glyph name="share" size={23} />
        <span data-at="run">
          <Glyph name="play" size={23} />
        </span>
      </div>
    </div>
  );
}
