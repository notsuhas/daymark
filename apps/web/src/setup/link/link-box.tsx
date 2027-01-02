import { designToQuery, type TParsedDesign } from "@daymark/core";

import { KeepBox } from "../../account/keep-box";
import type { ILogin } from "../../account/use-account";
import { LINK } from "../../content";
import { LinkRow } from "./link-row";
import { PhoneCode } from "./phone-code";
import { PhotoLink, UploadList } from "./photo-link";
import type { IUploads } from "./use-upload";

interface ILinkBox {
  result: TParsedDesign;
  hasPhoto: boolean;
  /** The link for the phone, once there is one. */
  link: string | undefined;
  /** Where this design can be opened on another device. */
  address: string;
  hasApp: boolean;
  uploads: IUploads;
  login: ILogin;
  slot: number | undefined;
  onSaved: (slot: number) => void;
}

/** Notes are stored, so their designs can't be in a link. */
export function needsLogin(result: TParsedDesign): boolean {
  return result.ok && result.design.cal !== "life" && result.design.track !== "none";
}

export function LinkBox(props: ILinkBox) {
  const { result, hasPhoto, link, address, hasApp, uploads, login, slot, onSaved } = props;

  return (
    <>
      {!result.ok && <p className="hint">{LINK.incomplete}</p>}
      {result.ok && hasPhoto && <PhotoLink uploads={uploads} hasApp={hasApp} />}
      {result.ok && !hasPhoto && (
        <>
          {link && <LinkRow link={link} hasApp={hasApp} />}
          <KeepBox
            login={login}
            design={String(designToQuery(result.design))}
            slot={slot}
            isNeeded={needsLogin(result)}
            onSaved={onSaved}
          />
          <PhoneCode address={address} />
        </>
      )}
      <UploadList uploads={uploads} />
    </>
  );
}
