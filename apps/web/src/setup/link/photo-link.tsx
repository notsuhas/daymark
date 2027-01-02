import { LINK } from "../../content";
import { Button } from "../../ui/button";
import { LinkRow } from "./link-row";
import type { IUploads } from "./use-upload";

export function PhotoLink(props: { uploads: IUploads; hasApp: boolean }) {
  const { uploads, hasApp } = props;
  const { path, isStale, isBusy, notice, create } = uploads;

  return (
    <div className="link-box">
      {path && <LinkRow link={window.location.origin + path} hasApp={hasApp} />}
      {(!path || isStale) && (
        <>
          <p className="hint">{isStale ? LINK.stale : LINK.photo}</p>
          <div className="link-actions">
            <Button variant="primary" disabled={isBusy} onClick={() => void create()}>
              {isBusy ? LINK.creating : LINK.create}
            </Button>
          </div>
        </>
      )}
      <p className="hint" role="status">
        {notice}
      </p>
    </div>
  );
}

/** They outlive the page, so there's a way to delete each of them later. */
export function UploadList({ uploads }: { uploads: IUploads }) {
  const { paths, remove } = uploads;

  if (paths.length === 0) return null;

  return (
    <div className="upload-list">
      <strong>{LINK.uploads}</strong>
      <p className="hint">{LINK.uploadsHint}</p>
      <ul>
        {paths.map((path, place) => (
          <li key={path}>
            <a href={path} target="_blank" rel="noreferrer">
              {LINK.wallpaper(place + 1)}
            </a>
            <Button
              variant="ghost"
              aria-label={LINK.removeOne(place + 1)}
              onClick={() => void remove(path)}
            >
              {LINK.remove}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
