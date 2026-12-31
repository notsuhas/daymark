import { useState } from "react";

import { CUSTOM_PHONE, platformOf } from "./design/draft";
import { useDraft } from "./design/use-draft";
import { useToday } from "./design/use-today";
import { Calendars } from "./page/calendars";
import { Footer } from "./page/footer";
import { Header } from "./page/header";
import { Hero } from "./page/hero";
import { Questions } from "./page/questions";
import { SetupGuide } from "./page/setup-guide";
import { Studio } from "./studio/studio";

export function App() {
  const [draft, change] = useDraft();
  const [link, setLink] = useState<string>();
  const [chosenPlatform, setChosenPlatform] = useState<"iphone" | "android">();
  const today = useToday(draft.tz);

  return (
    <>
      <Header />
      <main>
        <Hero born={draft.born} today={today} onBornChange={(born) => change({ born })} />
        <Calendars born={draft.born} today={today} onPick={(cal) => change({ cal })} />
        <Studio
          draft={draft}
          today={today}
          onChange={(next) => {
            const phone = typeof next === "function" ? undefined : next.phone;

            if (phone && phone !== CUSTOM_PHONE) setChosenPlatform(undefined);

            change(next);
          }}
          onLinkChange={setLink}
        />
        <SetupGuide
          platform={chosenPlatform ?? platformOf(draft.phone)}
          link={link}
          onPlatformChange={setChosenPlatform}
        />
        <Questions />
      </main>
      <Footer />
    </>
  );
}
