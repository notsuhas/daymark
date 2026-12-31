import { designToQuery, type TDesign, type TParsedDesign } from "@daymark/core";
import { useState } from "react";

import { LINK } from "../content";
import { TIME_ZONE } from "../design/draft";
import type { IPhoto } from "../photo/photo";
import { deleteWallpaper, uploadWallpaper } from "../photo/upload";
import { Button } from "../ui/button";
import { CopyButton } from "../ui/copy-button";
import { OpenInApp } from "./app-links";

interface ILinkBox {
  result: TParsedDesign;
  photo: IPhoto | undefined;
  /** Offers to open the link in the Android app. */
  hasApp: boolean;
}

export function LinkBox(props: ILinkBox) {
  const { result, photo, hasApp } = props;

  if (!result.ok) return <p className="link-box hint">{LINK.incomplete}</p>;
  if (photo) return <PhotoLink design={result.design} photo={photo} hasApp={hasApp} />;

  return (
    <div className="link-box">
      <Link
        link={`${window.location.origin}/wallpaper.png?${designToQuery(result.design)}`}
        zone={result.design.tz}
        hasApp={hasApp}
      />
    </div>
  );
}

interface ILink {
  link: string;
  zone: string | undefined;
  hasApp: boolean;
}

function Link(props: ILink) {
  const { link, zone = TIME_ZONE, hasApp } = props;

  return (
    <>
      <div className="link-row">
        <input
          readOnly
          aria-label={LINK.field}
          value={link}
          onFocus={(event) => event.target.select()}
        />
        <CopyButton text={link} variant="primary" />
      </div>
      {hasApp && <OpenInApp link={link} zone={zone} />}
      <p className="hint">
        {LINK.privacy}{" "}
        <a href={link} target="_blank" rel="noreferrer">
          {LINK.open}
        </a>
      </p>
    </>
  );
}

interface IPhotoLink {
  design: TDesign;
  photo: IPhoto;
  hasApp: boolean;
}

interface ISaved {
  design: TDesign;
  photo: IPhoto;
  path: string;
}

/** A photo wallpaper has to be uploaded before it has a link. */
function PhotoLink(props: IPhotoLink) {
  const { design, photo, hasApp } = props;
  const [saved, setSaved] = useState<ISaved>();
  const [isCreating, setIsCreating] = useState(false);
  const [notice, setNotice] = useState<string>();
  const isStale =
    saved !== undefined &&
    (saved.photo !== photo ||
      String(designToQuery(saved.design)) !== String(designToQuery(design)));

  const create = async () => {
    setIsCreating(true);
    setNotice(undefined);

    const upload = await uploadWallpaper(photo, design);

    setIsCreating(false);

    if (upload.ok) setSaved({ path: upload.path, design, photo });
    else setNotice(upload.message);
  };

  const remove = async () => {
    if (!saved) return;

    const isDeleted = await deleteWallpaper(saved.path);

    if (isDeleted) setSaved(undefined);

    setNotice(isDeleted ? LINK.removed : LINK.failed);
  };

  return (
    <div className="link-box">
      {saved && (
        <Link link={window.location.origin + saved.path} zone={saved.design.tz} hasApp={hasApp} />
      )}
      {(!saved || isStale) && <p className="hint">{isStale ? LINK.stale : LINK.photo}</p>}
      <div className="link-actions">
        {(!saved || isStale) && (
          <Button variant="primary" disabled={isCreating} onClick={() => void create()}>
            {isCreating ? LINK.creating : LINK.create}
          </Button>
        )}
        {saved && (
          <Button variant="ghost" onClick={() => void remove()}>
            {LINK.remove}
          </Button>
        )}
      </div>
      <p className="hint" role="status">
        {notice}
      </p>
    </div>
  );
}
