import type { TDay } from "@daymark/core";

import { DEPLOYMENT } from "../../site.config";
import { QUESTIONS, QUESTIONS_TITLE, SITE, type TCalendar } from "../content";
import { Accordion } from "../ui/accordion";
import { Calendars } from "./calendars";
import { Header } from "./header";
import { Hero } from "./hero";
import { HowItWorks } from "./how-it-works";
import { SetupList } from "./setup-list";

interface IHome {
  born: string;
  today: TDay;
  onOpen: (calendar: TCalendar) => void;
}

export function Home(props: IHome) {
  const { born, today, onOpen } = props;

  return (
    <>
      <Header />
      <main>
        <Hero today={today} />
        <Calendars born={born} today={today} onOpen={onOpen} />
        <HowItWorks />
        <SetupList />
        <section className="split" id="questions">
          <h2>{QUESTIONS_TITLE}</h2>
          <Accordion items={QUESTIONS} />
        </section>
      </main>
      <footer className="footer">
        <p>
          {SITE.footer} <a href={DEPLOYMENT.repo}>{SITE.code}</a>
        </p>
      </footer>
    </>
  );
}
