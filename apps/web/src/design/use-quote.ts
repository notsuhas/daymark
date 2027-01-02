import { formatDay, type IQuote, type TDay } from "@daymark/core";
import { useEffect, useState } from "react";

const RETRY_AFTER = 10_000;

/** The quote that the Worker will draw on this day. */
export function useQuote(today: TDay, isOn: boolean): IQuote | undefined {
  const [quote, setQuote] = useState<IQuote>();
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!isOn) return;

    const request = new AbortController();
    let retry: ReturnType<typeof setTimeout>;

    fetch(`/api/quote?day=${formatDay(today)}`, { signal: request.signal })
      .then(async (response) => {
        if (response.ok) setQuote(await response.json());
      })
      // The preview works without a quote for now, and the wallpaper gets its own.
      .catch(() => {
        retry = setTimeout(() => setTries((count) => count + 1), RETRY_AFTER);
      });

    return () => {
      request.abort();
      clearTimeout(retry);
    };
  }, [today, isOn, tries]);

  return quote;
}
