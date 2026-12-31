import { composePhoto, readPack } from "@daymark/core";

import { checkSlice, photoCodec } from "./codec";
import { problem, todayFor, wallpaper } from "./responses";

export interface IBindings {
  PHOTOS: {
    get(id: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
    put(id: string, packed: ArrayBuffer): Promise<void>;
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

  const packed = await readUpload(request, size);

  if (!packed) return problem(400, "The upload size doesn't match its length.");

  if (!readPack(packed, checkSlice)) return problem(400, "This isn't a Daymark photo wallpaper.");

  const id = newId();

  await env.PHOTOS.put(id, packed);

  return Response.json(
    { path: `/p/${id}.png` },
    { status: 201, headers: { "cache-control": "no-store" } },
  );
}

async function readUpload(request: Request, size: number): Promise<ArrayBuffer | undefined> {
  if (!request.body) return undefined;

  const reader = request.body.getReader();
  const packed = new Uint8Array(size);
  let offset = 0;

  while (true) {
    const { value, done } = await reader.read();

    if (done) return offset === size ? packed.buffer : undefined;
    if (offset + value.byteLength > size) {
      await reader.cancel();

      return undefined;
    }
    packed.set(value, offset);
    offset += value.byteLength;
  }
}

export async function photoWallpaper(request: Request, env: IBindings): Promise<Response> {
  const id = PHOTO_PATH.exec(new URL(request.url).pathname)?.[1];

  if (!id) return problem(404, "There is no wallpaper at this link.");

  if (request.method === "DELETE") {
    await env.PHOTOS.delete(id);

    return new Response(null, { status: 204 });
  }

  const packed = await env.PHOTOS.get(id, "arrayBuffer");
  const pack = packed && readPack(packed);

  if (!pack) return problem(404, "This wallpaper was deleted.");

  if (request.method === "HEAD") return wallpaper(null);

  return wallpaper(composePhoto(pack, todayFor(pack.design, request), photoCodec));
}
