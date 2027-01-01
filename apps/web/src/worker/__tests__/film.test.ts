import "../worker-configuration.d.ts";
import { expect, test } from "bun:test";

import { filmPart } from "../film";

const FILM = "0123456789";
const files = {
  fetch: async () => new Response(FILM, { headers: { "content-type": "video/mp4" } }),
};

test("a film can be read in parts, which iPhones insist on", async () => {
  const read = async (range?: string) => {
    const request = new Request("https://daymark.test/film.mp4", {
      headers: range ? { range } : {},
    });
    const { status, headers, body } = await filmPart(request, files);

    expect(headers.get("accept-ranges")).toBe("bytes");
    expect(headers.get("content-type")).toBe("video/mp4");

    return [status, headers.get("content-range"), await new Response(body).text()];
  };

  expect(await read()).toEqual([200, null, FILM]);
  expect(await read("bytes=0-1")).toEqual([206, "bytes 0-1/10", "01"]);
  expect(await read("bytes=4-")).toEqual([206, "bytes 4-9/10", "456789"]);
  expect(await read("bytes=-3")).toEqual([206, "bytes 7-9/10", "789"]);
  expect(await read("bytes=8-99")).toEqual([206, "bytes 8-9/10", "89"]);
  expect(await read("bytes=10-")).toEqual([416, "bytes */10", ""]);
  // Several parts at once are allowed to get the whole film instead.
  expect(await read("bytes=0-1,4-5")).toEqual([200, null, FILM]);
});
