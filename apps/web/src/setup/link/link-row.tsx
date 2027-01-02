import { LINK } from "../../content";
import { CopyButton } from "../../ui/copy-button";
import { OpenInApp } from "./app-links";

interface ILinkRow {
  link: string;
  /** Offers to open the link in the Android app. */
  hasApp: boolean;
}

export function LinkRow(props: ILinkRow) {
  const { link, hasApp } = props;

  return (
    <div className="link-box">
      <div className="link-row">
        <input
          readOnly
          aria-label={LINK.field}
          value={link}
          onFocus={(event) => event.target.select()}
        />
        <CopyButton text={link} variant="primary" />
      </div>
      {hasApp && <OpenInApp link={link} />}
      <p className="hint">
        {/* The key of a saved wallpaper comes after the #. */}
        {link.includes("#") ? LINK.secret : LINK.privacy}{" "}
        <a href={link.split("#")[0]} target="_blank" rel="noreferrer">
          {LINK.open}
        </a>
      </p>
    </div>
  );
}
