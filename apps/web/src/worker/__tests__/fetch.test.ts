import "../worker-configuration.d.ts";
import { bakePhoto } from "@daymark/core";
import { afterEach, expect, spyOn, test } from "bun:test";

import { decodePng, deflate, design } from "../../../../../packages/core/src/testing/support";
import worker from "../index";
import { inflate } from "../codec";
import type { IBindings } from "../photos";

const ORIGIN = "https://daymark.test";
const LINK = "/wallpaper.png?cal=life&born=2000-02-29&w=400&h=868&tz=Asia/Kolkata";
const PHOTO = Buffer.concat(
  bakePhoto(new Uint8ClampedArray(400 * 868 * 4), design("cal=year&group=months"), deflate),
);

function fixture(allowed = true) {
  const photos = new Map<string, ArrayBuffer>();
  const env: IBindings = {
    FILES: { fetch: async () => new Response() },
    QUOTES: "https://quotes.test/list.json",
    PHOTOS: {
      async get(id) {
        const packed = photos.get(id);

        return packed ? { arrayBuffer: async () => packed } : null;
      },
      async put(id, packed) {
        photos.set(id, packed);
      },
      async delete(id) {
        photos.delete(id);
      },
    },
    UPLOADS: {
      async limit({ key }) {
        return { success: allowed && key === "192.0.2.1" };
      },
    },
  };
  const fetch = (path: string, options?: RequestInit) =>
    worker.fetch(new Request(ORIGIN + path, options), env);
  const upload = (body: Uint8Array, length = body.length) =>
    fetch("/api/photos", {
      method: "POST",
      body: new Uint8Array(body),
      headers: { "content-length": String(length), "cf-connecting-ip": "192.0.2.1" },
    });

  return { env, fetch, photos, upload };
}

async function expectPng(response: Response, channels: number) {
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("content-type")).toBe("image/png");

  const png = decodePng([new Uint8Array(await response.arrayBuffer())]);

  expect(png).toMatchObject({ width: 400, height: 868 });
  expect(png.raw).toHaveLength((400 * channels + 1) * 868);
}

test("valid links return a fresh PNG and HEAD sends only headers", async () => {
  const { fetch } = fixture();

  await expectPng(await fetch(LINK), 1);

  const head = await fetch(LINK, { method: "HEAD" });

  expect(head.status).toBe(200);
  expect(head.headers.get("content-type")).toBe("image/png");
  expect(head.headers.get("cache-control")).toBe("no-store");
  expect(head.body).toBeNull();
});

test("a link without a time zone uses the place it is opened from", async () => {
  const { env } = fixture();
  const link = `${ORIGIN}/wallpaper.png?cal=year&w=400&h=868`;
  const opened = async (query: string, timezone: string) => {
    const request = Object.assign(new Request(link + query), { cf: { timezone } });

    return Buffer.from(await (await worker.fetch(request, env)).arrayBuffer());
  };
  // These two are 25 hours apart, so it's never the same day in both.
  const [ahead, behind] = ["Pacific/Kiritimati", "Pacific/Pago_Pago"] as const;

  expect((await opened("", ahead)).equals(await opened(`&tz=${ahead}`, behind))).toBe(true);
  expect((await opened("", ahead)).equals(await opened("", behind))).toBe(false);
});

test("a failure says nothing about the link that caused it", async () => {
  const { env } = fixture();
  const id = "a".repeat(32);

  env.PHOTOS.get = async (key) => {
    throw new Error(`Can't read ${key}`);
  };

  const response = await worker.fetch(new Request(`${ORIGIN}/p/${id}.png`), env);

  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain(id);
});

test("invalid dates, routes and long queries fail before drawing", async () => {
  const { fetch } = fixture();
  const invalid = await fetch(LINK.replace("2000", "1900"));

  expect(invalid.status).toBe(400);
  expect(await invalid.json()).toMatchObject({ field: "born" });
  expect((await fetch("/p/fake.png")).status).toBe(404);
  expect((await fetch(LINK + "&extra=" + "x".repeat(2048))).status).toBe(414);
  expect((await fetch("/wallpaper.png", { method: "HEAD" })).body).toBeNull();
});

test("a photo can be read by its opaque link, then deleted", async () => {
  const { fetch, upload, photos } = fixture();
  const created = await upload(PHOTO);

  expect(created.status).toBe(201);
  expect(created.headers.get("cache-control")).toBe("no-store");

  const path = "/p/" + [...photos.keys()][0] + ".png";

  expect(path).toMatch(/^\/p\/[a-f0-9]{32}\.png$/);
  expect(await created.json()).toEqual({ path });
  await expectPng(await fetch(path), 3);

  const head = await fetch(path, { method: "HEAD" });

  expect(head.status).toBe(200);
  expect(head.body).toBeNull();
  expect((await fetch(path, { method: "DELETE" })).status).toBe(204);
  expect((await fetch(path)).status).toBe(404);
  expect(photos.size).toBe(0);
});

test("misreported sizes, oversized uploads and corrupt packs are never stored", async () => {
  const { upload, photos } = fixture();
  const damaged = Buffer.from(PHOTO);

  damaged[damaged.length - 8] = 123;
  expect((await upload(damaged)).status).toBe(400);
  expect((await upload(PHOTO, 24 * 1024 * 1024 + 1)).status).toBe(413);
  expect((await upload(PHOTO, 1)).status).toBe(400);
  expect((await upload(PHOTO, PHOTO.length + 1)).status).toBe(400);
  expect((await upload(Buffer.from("<html>"))).status).toBe(400);
  expect(photos.size).toBe(0);
});

test("a rate-limited upload never writes", async () => {
  const { upload, photos } = fixture(false);

  expect((await upload(PHOTO)).status).toBe(429);
  expect(photos.size).toBe(0);
});

test("inflation is bounded by the dimensions of the individual band", () => {
  expect(() => inflate(deflate(new Uint8Array(2_000_000)), 10_000)).toThrow();
});

test("sizes in a pack have to add up, and chunks have to be image data", async () => {
  const { upload, photos } = fixture();
  const table = 12 + PHOTO.readUInt32BE(4);
  const first = table + 8 * PHOTO.readUInt32BE(8);
  const changes: [at: number, value: number][] = [
    [8, 0xffffffff],
    [table, 0],
    [table, 0xffffffff],
    [table, PHOTO.readUInt32BE(table) + 1],
    [first, 0],
    [first + 4, 0x74455874],
  ];

  for (const [at, value] of changes) {
    const pack = Buffer.from(PHOTO);

    pack.writeUInt32BE(value, at);
    expect((await upload(pack)).status).toBe(400);
  }

  expect(photos.size).toBe(0);
});

const source = spyOn(globalThis, "fetch");
const answerWith = (reply: () => Promise<Response>) =>
  source.mockImplementation(Object.assign(reply, { preconnect() {} }));
const listOf = (text: string) => Response.json([{ text, author: "Seneca" }]);

afterEach(() => source.mockReset());

test("the quote comes from its source, and the wallpaper draws the same one", async () => {
  const { fetch } = fixture();
  const drawn = async () =>
    Buffer.from(await (await fetch(`${LINK}&quote=1`)).arrayBuffer()).toString("base64");

  answerWith(async () => listOf("A new one."));

  const quote = await fetch("/api/quote?day=2026-12-31");
  const first = await drawn();

  expect(source).toHaveBeenCalledWith("https://quotes.test/list.json", expect.anything());

  expect(await quote.json()).toMatchObject({ lines: ["A new one."], author: "SENECA" });
  expect(quote.headers.get("cache-control")).toBe("public, max-age=3600");

  answerWith(async () => listOf("Another one."));
  expect(await drawn()).not.toBe(first);
});

test("the built-in quotes take over when the source is down or broken", async () => {
  const { fetch } = fixture();
  const answers = [
    async () => Promise.reject(new Error("Offline")),
    async () => new Response("Not found", { status: 404 }),
    async () => new Response("<html>"),
    async () => Response.json([]),
  ];

  for (const answer of answers) {
    answerWith(answer);

    const quote = await fetch("/api/quote?day=2026-12-31");

    expect(quote.status).toBe(200);
    expect(await quote.json()).toMatchObject({ author: expect.stringMatching(/^[A-Z ]+$/) });
    await expectPng(await fetch(`${LINK}&quote=1`), 1);
  }
});

test("wallpapers without a quote never ask for one", async () => {
  await expectPng(await fixture().fetch(LINK), 1);
  expect(source).not.toHaveBeenCalled();
  expect((await fixture().fetch("/api/quote?day=tomorrow")).status).toBe(400);
});
