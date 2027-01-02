import type { TDesign } from "@daymark/core";

import { LINK } from "../content";
import type { IBakeRequest } from "./bake.worker";
import { renderPhoto, type IPhoto } from "./photo";

const REFUSALS = new Map<number, string>([
  [413, LINK.large],
  [429, LINK.busy],
]);

type TUpload = { ok: true; path: string } | { ok: false; message: string };

export async function uploadWallpaper(photo: IPhoto, design: TDesign): Promise<TUpload> {
  try {
    const response = await fetch("/api/photos", {
      method: "POST",
      body: await bake(photo, design),
    });
    const { path }: { path?: string } = await response.json();

    if (response.ok && path) return { ok: true, path };

    return { ok: false, message: REFUSALS.get(response.status) ?? LINK.failed };
  } catch {
    return { ok: false, message: LINK.failed };
  }
}

export async function deleteWallpaper(path: string): Promise<boolean> {
  try {
    return (await fetch(path, { method: "DELETE" })).ok;
  } catch {
    return false;
  }
}

function bake(photo: IPhoto, design: TDesign): Promise<Blob> {
  const canvas = renderPhoto(photo, design.w, design.h, design.ground);
  const pixels = canvas.getContext("2d")?.getImageData(0, 0, design.w, design.h).data;

  if (!pixels) return Promise.reject(new Error("This browser can't read the photo"));

  const worker = new Worker(new URL("./bake.worker.ts", import.meta.url), { type: "module" });
  const request: IBakeRequest = { design, pixels };

  return new Promise<Blob>((resolve, reject) => {
    worker.addEventListener("message", ({ data }: MessageEvent<Blob>) => resolve(data));
    worker.addEventListener("error", () => reject(new Error("The photo couldn't be prepared")));
    worker.postMessage(request, [pixels.buffer]);
  }).finally(() => worker.terminate());
}
