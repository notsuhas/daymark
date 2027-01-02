import type { TDesign } from "@daymark/core";

import { SETUP, SHORTCUTS } from "../../content";
import { lookOf } from "../../ui/button";
import { RichText } from "../guide-parts";

/** A file's midnight is an exact moment, so there's one for each time zone. See docs/shortcuts.md. */
const FOLDER = -new Date(2027, 0, 1).getTimezoneOffset();

export function AddShortcut({ track }: { track: TDesign["track"] }) {
  const { file, about } = SHORTCUTS[track];

  return (
    <div className="link-box">
      <a className={lookOf({})} href={`/shortcuts/${FOLDER}/${encodeURIComponent(file)}.shortcut`}>
        {SETUP.getShortcut}
      </a>
      {about && (
        <p className="hint">
          <RichText text={about} />
        </p>
      )}
    </div>
  );
}
