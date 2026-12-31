import "../worker-configuration.d.ts";
import { bakePhoto } from "@daymark/core";
import { expect, test } from "bun:test";

import { decodePng, design } from "../../../../../packages/core/src/testing/support";
import worker from "../index";
import { deflate, inflate } from "../codec";
import type { IBindings } from "../photos";

const ORIGIN = "https://daymark.test";
const LINK = "/wallpaper.png?cal=life&born=2000-02-29&w=400&h=868&tz=Asia/Kolkata";
const PHOTO = Buffer.concat(
  bakePhoto(new Uint8ClampedArray(400 * 868 * 4), design("cal=year&group=months"), deflate),
);

function fixture(allowed = true) {
  const photos = new Map<string, ArrayBuffer>();
  const env: IBindings = {
    PHOTOS: {
      async get(id) {
        return photos.get(id) ?? null;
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

  return { fetch, photos, upload };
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

test("misreported sizes, oversized uploads and corrupt packs never reach KV", async () => {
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

test("a pack cannot reuse the same compressed bytes for many rows", async () => {
  const { upload, photos } = fixture();
  const end = 8 + PHOTO.readUInt32BE(4);
  const json = PHOTO.toString("utf8", 8, end);
  const aliased = json.replace(/"at":[1-9]\d*/, '"at":0');
  const prefix = Buffer.from(PHOTO.subarray(0, 8));

  expect(aliased).not.toBe(json);
  prefix.writeUInt32BE(Buffer.byteLength(aliased), 4);

  const pack = Buffer.concat([prefix, Buffer.from(aliased), PHOTO.subarray(end)]);

  expect((await upload(pack)).status).toBe(400);
  expect(photos.size).toBe(0);
});
