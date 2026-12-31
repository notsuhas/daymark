import type { TDay } from "@daymark/core";
import { useEffect, useState } from "react";

import { todayIn } from "./draft";

const CHECK_EVERY = 60_000;

/** Today's date in a time zone. It moves on at midnight, even on a page left open. */
export function useToday(timeZone: string): TDay {
  const [, setChecks] = useState(0);
  const today = todayIn(timeZone);

  useEffect(() => {
    const refresh = () => setChecks((checks) => checks + 1);
    const timer = setInterval(refresh, CHECK_EVERY);

    document.addEventListener("visibilitychange", refresh);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return today;
}
