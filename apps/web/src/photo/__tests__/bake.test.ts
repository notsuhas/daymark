/// <reference lib="dom" />
import { composePhoto, designFromQuery, formatDay, parseDay, readPack } from "@daymark/core";
import { expect, test } from "bun:test";

import { decodePng } from "../../../../../packages/core/src/testing/support";
import { photoTools } from "../../worker/codec";
import type { IBakeRequest } from "../bake.worker";

const LINKS = [
  "cal=life&born=1996-03-14&w=750&h=1334",
  "cal=year&group=months&now=outline&ahead=ffffff40&w=400&h=868",
  "cal=goal&title=Ship&from=2026-11-01&to=2027-03-14&quote=1&w=400&h=868",
];

/** Smooth areas compress into long runs and noise doesn't, so both paths of the packer are used. */
function photoOf(width: number, height: number) {
  let seed = 1;

  return Uint8ClampedArray.from({ length: width * height * 4 }, (_, i) => {
    if (i % 4 === 3) return 255;
    if (i < width * height) return 40;

    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;

    return seed >> 16;
  });
}

/** Runs the worker file itself, so the test can't drift from the way it calls pako. */
async function bake(request: IBakeRequest): Promise<ArrayBuffer> {
  const worker = new Worker(new URL("../bake.worker.ts", import.meta.url).href);

  try {
    const packed = await new Promise<Blob>((resolve, reject) => {
      worker.addEventListener("message", ({ data }: MessageEvent<Blob>) => resolve(data));
      worker.addEventListener("error", ({ message }) => reject(new Error(message)));
      worker.postMessage(request);
    });

    return await packed.arrayBuffer();
  } finally {
    worker.terminate();
  }
}

test.each(LINKS)("the Worker draws a photo baked in the browser: %s", async (link) => {
  const parsed = designFromQuery(new URLSearchParams(link));
  const today = parseDay("2026-12-31");

  if (!parsed.ok || today === undefined) throw new Error("The link should be valid");

  const { design } = parsed;
  const pack = readPack(await bake({ design, pixels: photoOf(design.w, design.h) }));

  if (!pack) throw new Error(`The pack for ${formatDay(today)} was refused`);

  expect(pack.design).toEqual(design);

  const png = decodePng(composePhoto(pack, today, photoTools));

  expect(png).toMatchObject({ width: design.w, height: design.h });
  expect(png.raw).toHaveLength((design.w * 3 + 1) * design.h);
});
