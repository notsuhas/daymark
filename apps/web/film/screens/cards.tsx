import type { ReactNode } from "react";

import { Badge, Glyph, type TGlyph } from "../icons/glyphs";
import { between, ease, TAP } from "../timeline";
import { IOS } from "../words";
import { Menu, TimePicker } from "./menus";
import type { IScreen } from "./screen";

const ROW = 44;

interface ICard {
  glyph: TGlyph;
  color: string;
  isRound?: boolean;
  children: ReactNode;
  /** Rows that fold out below, and how far they are open from 0 to 1. */
  details?: { rows: readonly IDetail[]; open: number };
}

interface IDetail {
  name: string;
  value?: string | undefined;
  /** How far a switch is turned on, from 0 to 1. */
  on?: number;
  at?: string | undefined;
}

function Card({ glyph, color, isRound = false, children, details }: ICard) {
  return (
    <div className="card">
      <div className="sentence">
        <Badge name={glyph} color={color} isRound={isRound} />
        {children}
      </div>
      <span className="remove">
        <Glyph name="close" size={11} weight={3} />
      </span>
      {details && (
        <div className="details" style={{ height: details.rows.length * ROW * details.open }}>
          {details.rows.map(({ name, value, on = 0, at }) => (
            <div key={name} data-at={at}>
              {name}
              {value === undefined ? <Switch on={on} at={`${at}-switch`} /> : <i>{value}</i>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Switch({ on, at }: { on: number; at: string }) {
  return (
    <span className="switch" data-at={at}>
      <span style={{ opacity: on }} />
      <span style={{ translate: `${on * 22}px 0` }} />
    </span>
  );
}

function Token(props: { children: string; at?: string; isEmpty?: boolean }) {
  const { children, at, isEmpty = false } = props;

  return (
    <span className={isEmpty ? "token unset" : "token"} data-at={at}>
      {children}
    </span>
  );
}

function Arrow({ open, at }: { open: number; at?: string }) {
  return (
    <span className="arrow" data-at={at} style={{ rotate: `${open * 90}deg` }}>
      <Glyph name="next" size={15} weight={2.6} />
    </span>
  );
}

export function TimeCard({ time }: { time: number }) {
  const isSet = time >= TAP.timeDone - 0.4;
  const open = between(time, TAP.details, TAP.detailsDone);
  const card = (
    <Card
      isRound
      glyph="clock"
      color={isSet ? "#ff9500" : "#8e8e93"}
      details={{
        open,
        rows: [
          ...IOS.details.map(([name, value], at) => ({
            name,
            value,
            at: at === 1 ? "repeat" : undefined,
          })),
          { name: IOS.automation, on: 1, at: "enabled" },
          { name: IOS.notify, on: 0 },
        ],
      }}
    >
      {IOS.at}
      <Token at="time" isEmpty={!isSet}>
        {isSet ? IOS.chosenTime : IOS.time}
      </Token>
      <Arrow open={open} at="details" />
    </Card>
  );

  return (
    <div className={isSet ? "trigger" : "trigger unset"}>
      {!isSet && <p>{IOS.configure}</p>}
      {card}
      <TimePicker time={time} />
    </div>
  );
}

export function DownloadCard({ time, link }: IScreen) {
  const isPasted = time >= TAP.paste;

  return (
    <div className="step" style={{ opacity: ease(time, TAP.download) }}>
      <Card glyph="arrowDown" color="#34c759">
        {`${IOS.getContents} `}
        <span className={isPasted ? "token link" : "token unset"} data-at="url">
          {isPasted ? link : IOS.url}
        </span>
        <Arrow open={0} />
      </Card>
      <Menu open={between(time, TAP.url, TAP.paste, 0.2)} place="above">
        <span data-at="paste">{IOS.paste}</span>
      </Menu>
    </div>
  );
}

export function WallpaperCard({ time }: { time: number }) {
  const [set, wallpaper, to] = IOS.set;
  const [contents, forWords] = IOS.setFrom;
  const [preview, crop, blur] = IOS.options;
  const open = ease(time, TAP.options);
  const hasHome = time < TAP.home;

  return (
    <div className="step linked" style={{ opacity: ease(time, TAP.set) }}>
      <Card
        glyph="flower"
        color="#30b0c7"
        details={{
          open,
          rows: [
            { name: preview, on: 1 - ease(time, TAP.preview, 0.25), at: "preview" },
            { name: crop, on: 1 - ease(time, TAP.crop, 0.25), at: "crop" },
            { name: blur, on: 1 },
          ],
        }}
      >
        {set}
        <Token at="wallpaper" isEmpty={time < TAP.wallpaperDone}>
          {wallpaper}
        </Token>
        {to}
        <br />
        <Token>{contents}</Token>
        {forWords}
        <br />
        <Token at="screens">{hasHome ? IOS.bothScreens : IOS.lockScreen}</Token>
        <Arrow open={open} at="options" />
      </Card>
      <Menu open={between(time, TAP.screens, TAP.screensDone, 0.25)} place="below">
        {[IOS.lockScreen, IOS.homeScreen].map((name, at) => (
          <span key={name} className="tick" data-at={at === 1 ? "home" : undefined}>
            <span style={{ opacity: at === 0 || hasHome ? 1 : 0 }}>
              <Glyph name="check" size={16} weight={2.6} />
            </span>
            {name}
          </span>
        ))}
      </Menu>
    </div>
  );
}
