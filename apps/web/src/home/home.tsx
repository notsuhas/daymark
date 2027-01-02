import { DEPLOYMENT } from "../../site.config";
import { PANEL, QUESTIONS, QUESTIONS_TITLE, SITE } from "../content";
import { Accordion } from "../ui/accordion";
import { LinkedText, ReportLink } from "../ui/linked-text";
import { EditSection } from "./edit/edit-section";
import { Header } from "./header";
import { Calendars } from "./sections/calendars";
import { Features } from "./sections/features";
import { Hero } from "./sections/hero";
import { HowItWorks } from "./sections/how-it-works";
import { SetupList } from "./sections/setup-list";
import { Weeks } from "./sections/weeks";
import { Wisdom } from "./sections/wisdom";

const ANSWERS = QUESTIONS.map(({ title, body }) => ({ title, body: <LinkedText text={body} /> }));

/** The front page. It's turned into HTML by the build, so nothing in it can react to anything. */
export function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Weeks />
        <Calendars />
        <Features />
        <Wisdom />
        <HowItWorks />
        <EditSection />
        <SetupList />
        <section className="split" id="questions">
          <h2>{QUESTIONS_TITLE}</h2>
          <Accordion items={ANSWERS} />
        </section>
      </main>
      <footer className="footer">
        <p>
          {SITE.footer} <a href={DEPLOYMENT.repo}>{SITE.code}</a> <ReportLink />
        </p>
        <p>
          <LinkedText text={SITE.credit} />
        </p>
      </footer>
      <template id="load-problem">
        <p className="load-problem" role="alert">
          {PANEL.missing} <a href="/">{PANEL.reload}</a>
        </p>
      </template>
    </>
  );
}
