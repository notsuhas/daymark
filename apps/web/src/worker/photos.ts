import { composePhoto, readPack } from "@daymark/core";

import { crc, photoTools } from "./codec";
import { quoteFor } from "./quotes";
import { problem, todayFor, wallpaper } from "./responses";

export interface IBindings {
  /** The files of the site. */
  FILES: { fetch(request: Request): Promise<Response> };
  /** The address of the list of quotes. */
  QUOTES: string;
  PHOTOS: {
    get(id: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | null>;
    put(id: string, packed: ArrayBuffer): Promise<unknown>;
    delete(id: string): Promise<void>;
  };
  UPLOADS: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

const MAX_PACK_BYTES = 24 * 1024 * 1024;
const PHOTO_PATH = /^\/p\/([0-9a-f]{32})\.png$/;

function newId(): string {
  return crypto.randomUUID().replaceAll("-", "");
}

export async function savePhoto(request: Request, env: IBindings): Promise<Response> {
  const caller = request.headers.get("cf-connecting-ip") ?? "unknown";
  const { success: isAllowed } = await env.UPLOADS.limit({ key: caller });

  if (!isAllowed) return problem(429, "Too many uploads. Wait a minute and try again.");

  const length = request.headers.get("content-length");
  const size = Number(length);

  if (!length || !/^\d+$/.test(length) || !size) return problem(411, "The upload has no size.");
  if (size > MAX_PACK_BYTES) return problem(413, "This photo is too detailed. Blur it a little.");

  // The body never holds more than its length says, because Cloudflare stops reading there.
  const packed = await request.arrayBuffer();

  if (packed.byteLength !== size) return problem(400, "The upload size doesn't match its length.");

  if (!readPack(packed, crc)) return problem(400, "This isn't a Daymark photo wallpaper.");

  const id = newId();

  await env.PHOTOS.put(id, packed);

  return Response.json(
    { path: `/p/${id}.png` },
    { status: 201, headers: { "cache-control": "no-store" } },
  );
}

export async function photoWallpaper(request: Request, env: IBindings): Promise<Response> {
  const id = PHOTO_PATH.exec(new URL(request.url).pathname)?.[1];

  if (!id) return problem(404, "There is no wallpaper at this link.");

  if (request.method === "DELETE") {
    await env.PHOTOS.delete(id);

    return new Response(null, { status: 204 });
  }

  const stored = await env.PHOTOS.get(id);
  const pack = stored && readPack(await stored.arrayBuffer());

  if (!pack) return problem(404, "This wallpaper was deleted.");

  if (request.method === "HEAD") return wallpaper(null);

  const today = todayFor(pack.design, request);
  const quote = await quoteFor(pack.design, today, env.QUOTES);

  return wallpaper(composePhoto(pack, today, photoTools, quote));
}
