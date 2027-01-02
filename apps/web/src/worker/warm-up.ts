import { constants, deflateRawSync } from "node:zlib";
import {
  bakePhoto,
  composePhoto,
  designFromQuery,
  quoteOn,
  readPack,
  type TDesign,
} from "@daymark/core";

import { crc, kernel, photoTools } from "./codec";
import { BACKUP } from "./quotes";
import { todayFor } from "./responses";

const SIZE = "quote=1&w=320&h=568&tz=Asia/Kolkata";
const LIFE = `cal=life&born=1960-03-14&${SIZE}`;
const YEAR = `cal=year&sky=1&${SIZE}`;
const GOAL = `cal=goal&title=Goal&from=2026-01-01&to=2026-02-01&${SIZE}`;

/**
 * Most requests reach a new Worker, where code is slowest the first time it runs. Drawing samples
 * at startup, which has its own CPU limit, takes that cost out of the first request.
 */
export function warmUp() {
  // Cloudflare's clock reads 1970 until the first request, which these samples allow for.
  for (const design of [GOAL, YEAR, LIFE].map(sampleOf)) {
    const today = todayFor(design);

    kernel.drawFlat(design, today, { quote: quoteOn(BACKUP, today) });
  }

  // A life with some weeks lived runs nearly all of the photo code.
  const life = sampleOf(LIFE);
  const photo = new Uint8ClampedArray(life.w * life.h * 4);
  const pack = readPack(joined(bakePhoto(photo, life, deflate)), crc);

  if (!pack) throw new Error("The sample photo is invalid");

  composePhoto(pack, todayFor(life), photoTools, quoteOn(BACKUP, todayFor(life)));
}

function deflate(raw: Uint8Array): Uint8Array {
  return deflateRawSync(raw, { finishFlush: constants.Z_FULL_FLUSH });
}

function sampleOf(query: string): TDesign {
  const parsed = designFromQuery(new URLSearchParams(query));

  if (!parsed.ok) throw new Error(parsed.message);

  return parsed.design;
}

function joined(parts: readonly Uint8Array[]): ArrayBuffer {
  const all = new Uint8Array(parts.reduce((sum, { length }) => sum + length, 0));
  let at = 0;

  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }

  return all.buffer;
}
