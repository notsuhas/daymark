import { designToQuery, type TDesign } from "@daymark/core";
import { useState } from "react";

import { LINK } from "../../content";
import type { IPhoto } from "../../photo/photo";
import { deleteWallpaper, uploadWallpaper } from "../../photo/upload";
import { keepUploads, keptUploads } from "../../photo/uploads";

interface IMade {
  design: string;
  photo: IPhoto;
  path: string;
}

export interface IUploads {
  /** The photo wallpaper made last, even when the design has changed since. */
  path: string | undefined;
  /** Every one that this browser made and didn't delete. */
  paths: readonly string[];
  isStale: boolean;
  isBusy: boolean;
  notice: string | undefined;
  create: () => Promise<void>;
  remove: (path: string) => Promise<void>;
}

/** A photo wallpaper has to be uploaded before it has a link. */
export function useUpload(design: TDesign | undefined, photo: IPhoto | undefined): IUploads {
  const [made, setMade] = useState<IMade>();
  const [paths, setPaths] = useState(keptUploads);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState<string>();
  const query = design && String(designToQuery(design));

  const keep = (next: string[]) => {
    keepUploads(next);
    setPaths(next);
  };

  const create = async () => {
    if (!design || !photo) return;

    setIsBusy(true);
    setNotice(undefined);

    const upload = await uploadWallpaper(photo, design);

    setIsBusy(false);

    if (upload.ok) {
      setMade({ path: upload.path, design: String(designToQuery(design)), photo });
      keep([...paths, upload.path]);
    } else setNotice(upload.message);
  };

  const remove = async (path: string) => {
    const isDeleted = await deleteWallpaper(path);

    if (isDeleted) {
      keep(paths.filter((other) => other !== path));
      setMade((last) => (last?.path === path ? undefined : last));
    }

    setNotice(isDeleted ? LINK.removed : LINK.failed);
  };

  return {
    path: made?.path,
    paths,
    isStale: made !== undefined && (made.photo !== photo || made.design !== query),
    isBusy,
    notice,
    create,
    remove,
  };
}
