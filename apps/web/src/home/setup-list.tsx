import { GUIDES } from "../content/setup";
import { SETUP } from "../content/strings";
import { GuideParts } from "../setup/guide-parts";
import { Accordion } from "../ui/accordion";

/** The phone steps, for anyone who wants to see what's involved before designing something. */
export function SetupList() {
  const items = (["iphone", "android"] as const).map((platform) => ({
    title: SETUP.names[platform],
    body: (
      <div className="setup-list-guide">
        <GuideParts parts={GUIDES[platform].parts} />
        <h3>{SETUP.trouble}</h3>
        <dl>
          {GUIDES[platform].troubleshooting.map(({ title, body }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{body}</dd>
            </div>
          ))}
        </dl>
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
