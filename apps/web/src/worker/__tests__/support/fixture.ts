import "../../worker-configuration.d.ts";
import { expect } from "bun:test";

import { decodePng } from "../../../../../../packages/core/src/testing/support";
import worker from "../../index";
import type { IBindings } from "../../photos";

export const ORIGIN = "https://daymark.test";

const etagOf = (content: ArrayBuffer | string) => String(Bun.hash(content));

export function fixture(allowed = true) {
  const photos = new Map<string, ArrayBuffer | string>();
  const env: IBindings = {
    FILES: { fetch: async () => new Response() },
    QUOTES: "https://quotes.test/list.json",
    STORAGE: {
      async get(id) {
        const stored = photos.get(id);

        return stored === undefined
          ? null
          : {
              etag: etagOf(stored),
              arrayBuffer: () => new Response(stored).arrayBuffer(),
              text: () => new Response(stored).text(),
            };
      },
      async put(id, content, options) {
        const stored = photos.get(id);
        const condition = options?.onlyIf;

        if (condition && "etagMatches" in condition) {
          if (stored === undefined || etagOf(stored) !== condition.etagMatches) return null;
        } else if (condition && stored !== undefined) {
          return null;
        }

        photos.set(id, content);

        return {};
      },
      async delete(id) {
        photos.delete(id);
      },
    },
    LOGINS: { limit: async () => ({ success: allowed }) },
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

export async function expectPng(response: Response, channels: number) {
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("content-type")).toBe("image/png");

  const png = decodePng([new Uint8Array(await response.arrayBuffer())]);

  expect(png).toMatchObject({ width: 400, height: 868 });
  expect(png.raw).toHaveLength((400 * channels + 1) * 868);
}
