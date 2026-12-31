import { designToQuery, type TDesign, type TParsedDesign } from "@daymark/core";
import { useEffect, useState } from "react";

import { LINK } from "../content/strings";
import type { IPhoto } from "../photo/photo";
import { deleteWallpaper, uploadWallpaper } from "../photo/upload";
import { CopyButton } from "../ui/copy-button";

interface ILinkPanel {
  result: TParsedDesign;
  photo: IPhoto | undefined;
  onLinkChange: (link: string | undefined) => void;
}

export function LinkPanel(props: ILinkPanel) {
  const { result, photo, onLinkChange } = props;
  const design = result.ok ? result.design : undefined;

  return (
    <div className="link-panel">
      <h3>{LINK.title}</h3>
      {!design && <p className="hint">{LINK.incomplete}</p>}
      {design && !photo && <FlatLink design={design} onLinkChange={onLinkChange} />}
      {design && photo && <PhotoLink design={design} photo={photo} onLinkChange={onLinkChange} />}
    </div>
  );
}

function FlatLink(props: { design: TDesign; onLinkChange: ILinkPanel["onLinkChange"] }) {
  const { design, onLinkChange } = props;
  const link = `${window.location.origin}/wallpaper.png?${designToQuery(design)}`;

  useEffect(() => {
    onLinkChange(link);

    return () => onLinkChange(undefined);
  }, [link, onLinkChange]);

  return (
    <>
      <p className="hint">{LINK.ready}</p>
      <LinkField link={link} />
    </>
  );
}

function LinkField(props: { link: string }) {
  const { link } = props;

  return (
    <>
      <input
        className="link-field"
        readOnly
        aria-label={LINK.field}
        value={link}
        onFocus={(event) => event.target.select()}
      />
      <div className="actions">
        <CopyButton text={link} />
        <a className="link" href={link} target="_blank" rel="noreferrer">
          {LINK.open}
        </a>
      </div>
    </>
  );
}

interface IPhotoLink {
  design: TDesign;
  photo: IPhoto;
  onLinkChange: ILinkPanel["onLinkChange"];
}

interface ISaved {
  path: string;
  design: TDesign;
  photo: IPhoto;
}

function PhotoLink(props: IPhotoLink) {
  const { design, photo, onLinkChange } = props;
  const [saved, setSaved] = useState<ISaved>();
  const [isCreating, setIsCreating] = useState(false);
  const [notice, setNotice] = useState<string>();
  const link = saved && window.location.origin + saved.path;
  const isStale = saved && (saved.design !== design || saved.photo !== photo);

  useEffect(() => {
    onLinkChange(link);

    return () => onLinkChange(undefined);
  }, [link, onLinkChange]);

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
    <>
      <p className="hint">{isStale ? LINK.stale : saved ? LINK.ready : LINK.readyPhoto}</p>
      {link && <LinkField link={link} />}
      <div className="actions">
        {(!saved || isStale) && (
          <button
            type="button"
            className="button"
            disabled={isCreating}
            onClick={() => void create()}
          >
            {isCreating ? LINK.creating : LINK.create}
          </button>
        )}
        {saved && (
          <button type="button" className="link" onClick={() => void remove()}>
            {LINK.remove}
          </button>
        )}
      </div>
      <p className="hint" role="status">
        {notice}
      </p>
    </>
  );
}
