import { designFromQuery, designToQuery, type IDayRecord, type TDesign } from "@daymark/core";

import { problem } from "../responses";
import { fieldOf } from "./body";

const MAX_DESIGNS = 7;
const MAX_DISTANCE = 1000;

/** What a request notes about a day. Null clears it, and what isn't named stays. */
export function noteIn(body: unknown): IDayRecord | Response {
  const result = fieldOf(body, "result");
  const distance = fieldOf(body, "distance");
  const note: IDayRecord = {};

  if (result === "win" || result === "loss") note.result = result;
  else if (result === null) note.result = undefined;
  else if (result !== undefined) return problem(400, "A day is a win or a loss.", "result");

  if (typeof distance === "number" && distance >= 0 && distance <= MAX_DISTANCE)
    note.distance = distance || undefined;
  else if (distance === null) note.distance = undefined;
  else if (distance !== undefined)
    return problem(400, `Distances are 0 to ${MAX_DISTANCE} kilometers.`, "distance");

  return note;
}

export function designsIn(body: unknown): string[] | Response {
  const queries = fieldOf(body, "designs");

  if (!Array.isArray(queries) || queries.length < 1 || queries.length > MAX_DESIGNS)
    return problem(400, `A wallpaper has 1 to ${MAX_DESIGNS} designs.`, "designs");

  const designs: string[] = [];

  for (const query of queries) {
    const parsed = designFromQuery(new URLSearchParams(String(query)));

    if (!parsed.ok) return problem(400, parsed.message, parsed.field);

    designs.push(designToQuery(parsed.design).toString());
  }

  return designs;
}

export function designOf(query: string): TDesign[] {
  const parsed = designFromQuery(new URLSearchParams(query));

  return parsed.ok ? [parsed.design] : [];
}
