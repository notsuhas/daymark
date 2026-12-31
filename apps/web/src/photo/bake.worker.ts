import { bakePhoto, type TDesign } from "@daymark/core";
import { Deflate, Z_FULL_FLUSH } from "pako";

export interface IBakeRequest {
  design: TDesign;
  pixels: Uint8ClampedArray<ArrayBuffer>;
}

function deflate(raw: Uint8Array): Uint8Array {
  const deflater = new Deflate({ raw: true, level: 6 });
  const chunks: Uint8Array[] = [];

  deflater.onData = (chunk) => chunks.push(chunk);
  deflater.push(raw, Z_FULL_FLUSH);

  const joined = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
  let at = 0;

  for (const chunk of chunks) {
    joined.set(chunk, at);
    at += chunk.length;
  }

  return joined;
}

self.addEventListener("message", ({ data }: MessageEvent<IBakeRequest>) => {
  const parts = bakePhoto(data.pixels, data.design, deflate);

  self.postMessage(new Blob(parts.map((part) => new Uint8Array(part))));
});
