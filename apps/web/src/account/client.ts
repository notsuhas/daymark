import type { IDayRecord } from "@daymark/core";

import { KEEP } from "../content";
import { hasPasskeys, newPasskey, provePasskey } from "./passkey";

/** A saved wallpaper, as the Worker returns it. */
export interface IAccount {
  path: string;
  designs: string[];
  days: Record<string, IDayRecord>;
}

/** A note to change. Null clears a value, and one that is left out stays. */
export interface INote {
  result?: "win" | "loss" | null;
  distance?: number | null;
}

/** Something to tell the person, in the site's language. */
export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }
}

const REASONS = new Map<number, string>([
  [401, KEEP.unknown],
  [404, KEEP.gone],
  [429, KEEP.busy],
]);

async function ask(method: string, path: string, key?: string, body?: unknown) {
  const response = await fetch(path, {
    method,
    headers: key ? { authorization: `Bearer ${key}` } : {},
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }).catch(() => undefined);

  if (!response?.ok)
    throw new Problem(REASONS.get(response?.status ?? 0) ?? KEEP.failed, response?.status);

  return response;
}

async function send<T>(...request: Parameters<typeof ask>): Promise<T> {
  return (await ask(...request)).json();
}

async function challenge(): Promise<string> {
  if (!hasPasskeys()) throw new Problem(KEEP.unsupported);

  const { challenge: text } = await send<{ challenge: string }>("GET", "/api/login");

  return text;
}

export async function createAccount(design: string): Promise<string> {
  const passkey = await newPasskey(await challenge());

  if (!passkey) throw new Problem(KEEP.cancelled);

  const { key } = await send<{ key: string }>("POST", "/api/wallpapers", undefined, {
    designs: [design],
    passkey,
  });

  return key;
}

export async function findKey(): Promise<string> {
  const proof = await provePasskey(await challenge());

  if (!proof) throw new Problem(KEEP.cancelled);

  return (await send<{ key: string }>("POST", "/api/login", undefined, proof)).key;
}

export const readAccount = (key: string) => send<IAccount>("GET", "/api/wallpaper", key);

export const saveDesigns = (key: string, designs: readonly string[]) =>
  send<IAccount>("PUT", "/api/wallpaper", key, { designs });

export const saveDay = (key: string, day: string, note: INote) =>
  send<IAccount>("PUT", "/api/wallpaper/days", key, { day, ...note });

export const deleteAccount = (key: string) => ask("DELETE", "/api/wallpaper", key);
