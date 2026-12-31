import { designFromQuery } from "@daymark/core";

import { kernel } from "./codec";
import { photoWallpaper, savePhoto, type IBindings } from "./photos";
import { problem, todayFor, wallpaper } from "./responses";
import { warmUp } from "./warm-up";

const READS = ["GET", "HEAD"];

warmUp();

function route(request: Request, env: IBindings): Response | Promise<Response> {
  const url = new URL(request.url);
  const isRead = READS.includes(request.method);

  if (url.pathname === "/wallpaper.png" && isRead) return flatWallpaper(url, request);
  if (url.pathname === "/api/photos" && request.method === "POST") return savePhoto(request, env);
  if (url.pathname.startsWith("/p/") && (isRead || request.method === "DELETE")) {
    return photoWallpaper(request, env);
  }

  return problem(404, "Nothing lives at this address.");
}

function flatWallpaper(url: URL, request: Request): Response {
  if (url.search.length > 2048) return problem(414, "This link is too long.");

  const parsed = designFromQuery(url.searchParams);

  if (!parsed.ok) return problem(400, parsed.message, parsed.field);

  if (request.method === "HEAD") return wallpaper(null);

  return wallpaper([kernel.drawFlat(parsed.design, todayFor(parsed.design, request))]);
}

export default {
  async fetch(request: Request, env: IBindings) {
    let response: Response;

    try {
      response = await route(request, env);
    } catch {
      // URLs and exception messages can contain birthdays or private photo links.
      response = problem(500, "Something broke while drawing this wallpaper. Try again.");
    }

    return request.method === "HEAD" ? new Response(null, response) : response;
  },
} satisfies ExportedHandler<Env>;
