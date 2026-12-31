import { parseDay, quoteOn, type IQuote, type TDay, type TDesign } from "@daymark/core";
import BACKUP from "stoic-quotes/data/quotes.json";

import { problem } from "./responses";

const DAY_SECONDS = 86_400;
const PATIENCE_MS = 1500;

/** The list as it was at the last update of the dependencies, for when its source is down. */
export { BACKUP };

export async function quoteFor(
  design: TDesign,
  today: TDay,
  source: string,
): Promise<IQuote | undefined> {
  return design.quote === "1" ? newestQuote(today, source) : undefined;
}

/** The preview asks for the quote here, so it always shows the same one as the phone. */
export async function dailyQuote(url: URL, source: string): Promise<Response> {
  const day = parseDay(url.searchParams.get("day") ?? "");

  if (day === undefined) return problem(400, "Add a day, like ?day=2026-12-31.", "day");

  const quote = await newestQuote(day, source);

  if (!quote) return problem(404, "There is no quote for this day.");

  return Response.json(quote, {
    headers: { "cache-control": "public, max-age=3600" },
  });
}

async function newestQuote(day: TDay, source: string): Promise<IQuote | undefined> {
  try {
    // Cloudflare keeps the list for a day, so new quotes arrive by themselves.
    const response = await fetch(source, {
      cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": DAY_SECONDS, "300-599": 0 } },
      signal: AbortSignal.timeout(PATIENCE_MS),
    });
    const quote = response.ok ? quoteOn(await response.json(), day) : undefined;

    if (quote) return quote;
  } catch {
    // A wallpaper with an older quote is better than none.
  }

  return quoteOn(BACKUP, day);
}
