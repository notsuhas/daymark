import type { IDayRecord } from "@daymark/core";

import type { IBindings } from "../photos";
import { problem } from "../responses";

const TRIES = 4;

/** What is stored for a wallpaper that can change behind its link. */
export interface ISaved {
  /** The queries of its designs. With more than one, they take turns every midnight. */
  designs: string[];
  /** What was noted for each day, such as 2027-01-02. */
  days: Record<string, IDayRecord>;
  /** Where its login is stored, to delete both together. */
  login: string;
}

/** Saves a change, and starts over when another device saved one in between. */
export async function change(
  id: string,
  env: IBindings,
  edit: (saved: ISaved) => ISaved | undefined,
): Promise<Response> {
  for (let tries = 0; tries < TRIES; tries++) {
    const saved = await read(id, env);

    if (!saved) return gone();

    const data = edit(saved.data);

    if (!data) return problem(413, "This wallpaper has no room for more days.");

    const isSaved = await env.STORAGE.put(placeOf(id), JSON.stringify(data), {
      onlyIf: { etagMatches: saved.etag },
    });

    if (isSaved) return show(id, data);
  }

  return problem(409, "Another change came first. Try again.");
}

export async function read(id: string, env: IBindings) {
  const stored = await env.STORAGE.get(placeOf(id));

  if (!stored) return undefined;

  // Only this file writes here, and it checks everything first.
  const data: ISaved = JSON.parse(await stored.text());

  return { data, etag: stored.etag };
}

/** The public link comes from the private key, which is never stored. */
export async function idOf(key: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));

  return Buffer.from(hash).toString("hex").slice(0, 32);
}

export const placeOf = (id: string) => `live/${id}`;
export const pathOf = (id: string) => `/w/${id}.png`;
export const gone = () => problem(404, "There is no wallpaper at this link.");

export function show(id: string, { designs, days }: ISaved): Response {
  return answer({ path: pathOf(id), designs, days });
}

export function answer(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}
