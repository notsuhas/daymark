import { CALENDARS, LINK, PANEL } from "../../src/content";
import { ease, TAP } from "../timeline";
import { Glyph } from "../icons/glyphs";
import type { IScreen } from "./screen";

/** The setup panel in Safari, with only what the film talks about. */
export function Site({ time, wallpaper, link }: IScreen) {
  const isCopied = time >= TAP.copy;

  return (
    <div className="site">
      <span className="grip" />
      <p>{CALENDARS.year.name}</p>
      <h2>{PANEL.title}</h2>
      <p>{PANEL.lead("Shortcuts")}</p>
      <div className="site-preview">
        <img src={wallpaper} alt="" />
      </div>
      <p className="site-label">{LINK.field}</p>
      <div className="site-link">
        <span>{link}</span>
        <b
          data-at="copy"
          style={{ scale: 1 - 0.04 * (ease(time, TAP.copy, 0.1) - ease(time, TAP.copy + 0.1)) }}
        >
          <Glyph name={isCopied ? "check" : "copy"} size={15} />
          {isCopied ? LINK.copied : LINK.copy}
        </b>
      </div>
      <div className="safari">
        <span>
          <Glyph name="back" />
        </span>
        <span>
          <Glyph name="lock" size={14} />
          {new URL(link).host}
        </span>
        <span>
          <Glyph name="dots" />
        </span>
      </div>
    </div>
  );
}
