import { DEPLOYMENT } from "../../site.config";
import { SITE } from "../content";

const LINK = /\[([^\]]+)\]\((https:[^)]+)\)/;

/** Text with links in it, written as [words](https://address) so a translation can move them. */
export function LinkedText({ text }: { text: string }) {
  const [before, words, address] = text.split(LINK);

  if (!address) return text;

  return (
    <>
      {before}
      <a href={address}>{words}</a>
      <LinkedText text={text.slice(text.indexOf(`(${address})`) + address.length + 2)} />
    </>
  );
}

/** Opens in its own tab, so a design that's being made stays. */
export function ReportLink() {
  return (
    <a href={DEPLOYMENT.issues} target="_blank" rel="noreferrer">
      {SITE.report}
    </a>
  );
}
