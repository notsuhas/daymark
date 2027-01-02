import { GUIDES, SETUP, SITE } from "../../content";
import { ByHand } from "../../setup/by-hand";
import { DownloadApp } from "../../setup/link/app-links";
import { Films } from "../../setup/film/films";
import { GuideParts } from "../../setup/guide-parts";
import { Accordion } from "../../ui/accordion";
import { ReportLink } from "../../ui/linked-text";

/** The phone steps, for anyone who wants to see what's involved before designing something. */
export function SetupList() {
  const items = (["iphone", "android"] as const).map((platform) => ({
    title: SETUP.names[platform],
    body: (
      <div className="setup-list-guide">
        {platform === "android" && <Films platform={platform} place="guide" />}
        <GuideParts parts={GUIDES[platform].parts} slots={{ download: <DownloadApp /> }} />
        {platform === "iphone" && <ByHand place="guide" slots={{}} />}
        <h3>{SETUP.trouble}</h3>
        <dl>
          {GUIDES[platform].troubleshooting.map(({ title, body }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{body}</dd>
            </div>
          ))}
        </dl>
        <p className="hint">
          {SITE.stuck} <ReportLink />
        </p>
      </div>
    ),
  }));

  return (
    <section className="split" id="setup">
      <h2>{SETUP.title}</h2>
      <Accordion items={items} />
    </section>
  );
}
