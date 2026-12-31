import { DEPLOYMENT } from "../../site.config";
import { LINK, SETUP } from "../content";
import { lookOf } from "../ui/button";

const DOWNLOAD = `${DEPLOYMENT.repo}/releases/latest/download/daymark.apk`;
const SOURCE = `${DEPLOYMENT.repo}/tree/main/apps/android`;

export function DownloadApp() {
  return (
    <div className="app-links">
      <a className={lookOf({})} href={DOWNLOAD}>
        {SETUP.download}
      </a>
      <a className={lookOf({ variant: "ghost" })} href={SOURCE}>
        {SETUP.source}
      </a>
    </div>
  );
}

/** The app needs a time zone to know when the day changes, and photo links don't have one. */
function withZone(link: string, zone: string): string {
  const url = new URL(link);

  if (!url.searchParams.has("tz")) url.searchParams.set("tz", zone);

  return url.href;
}

/** Chrome opens this in the app, or goes to the setup steps when the app isn't installed. */
function appAddress(link: string, zone: string): string {
  const extras = [
    "scheme=daymark",
    `package=${DEPLOYMENT.androidApp}`,
    `S.browser_fallback_url=${encodeURIComponent(`${DEPLOYMENT.url}/#setup`)}`,
  ];

  return `intent://open?link=${encodeURIComponent(withZone(link, zone))}#Intent;${extras.join(";")};end`;
}

/** Only Android can open the app. Anywhere else, the link has to be copied over. */
export function OpenInApp(props: { link: string; zone: string }) {
  if (!navigator.userAgent.includes("Android")) return null;

  return (
    <a className={lookOf({})} href={appAddress(props.link, props.zone)}>
      {LINK.openInApp}
    </a>
  );
}
