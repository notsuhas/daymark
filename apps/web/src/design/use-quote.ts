import { formatDay, type IQuote, type TDay } from "@daymark/core";
import { useEffect, useState } from "react";

/** The quote that the Worker will draw on this day. */
export function useQuote(today: TDay, isOn: boolean): IQuote | undefined {
  const [quote, setQuote] = useState<IQuote>();

  useEffect(() => {
    if (!isOn) return;

    const request = new AbortController();

    fetch(`/api/quote?day=${formatDay(today)}`, { signal: request.signal })
      .then(async (response) => {
        if (response.ok) setQuote(await response.json());
      })
      // The preview works without a quote, and the wallpaper gets its own.
      .catch(() => {});

    return () => request.abort();
  }, [today, isOn]);

  return quote;
}
