import type { IBindings } from "./photos";

/** The first and last byte that were asked for. Anything unusual gets the whole file. */
function partOf(range: string | null, size: number): [first: number, last: number] | undefined {
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(range ?? "") ?? [];

  if (from) return [Number(from), to ? Math.min(Number(to), size - 1) : size - 1];

  return to ? [Math.max(0, size - Number(to)), size - 1] : undefined;
}

/** Safari only plays a film that can be read in parts, and Cloudflare sends its files whole. */
export async function filmPart(request: Request, files: IBindings["FILES"]): Promise<Response> {
  const file = await files.fetch(request);

  // Without this file, the answer is the front page.
  if (file.status !== 200 || !file.headers.get("content-type")?.startsWith("video/")) return file;

  const headers = new Headers(file.headers);
  const range = request.method === "GET" ? request.headers.get("range") : null;

  headers.set("accept-ranges", "bytes");

  if (!range) return new Response(file.body, { headers });

  const bytes = await file.arrayBuffer();
  const part = partOf(range, bytes.byteLength);

  if (!part) return new Response(bytes, { headers });

  const [first, last] = part;

  headers.delete("content-length");

  if (first > last) {
    headers.set("content-range", `bytes */${bytes.byteLength}`);

    return new Response(null, { status: 416, headers });
  }

  headers.set("content-range", `bytes ${first}-${last}/${bytes.byteLength}`);

  return new Response(bytes.slice(first, last + 1), { status: 206, headers });
}
