import { designFromQuery } from "@daymark/core";

import { kernel } from "./codec";
import { filmPart } from "./film";
import { createLive, liveWallpaper, logIn, ownLive } from "./live/live";
import { photoWallpaper, savePhoto, type IBindings } from "./photos";
import { dailyQuote, quoteFor } from "./quotes";
import { problem, todayFor, wallpaper } from "./responses";
import { warmUp } from "./warm-up";

const READS = ["GET", "HEAD"];

warmUp();

function route(request: Request, env: IBindings): Response | Promise<Response> {
  const url = new URL(request.url);
  const isRead = READS.includes(request.method);

  if (url.pathname === "/wallpaper.png" && isRead) return flatWallpaper(url, request, env);
  if (url.pathname === "/api/quote" && isRead) return dailyQuote(url, env.QUOTES);
  if (url.pathname === "/api/photos" && request.method === "POST") return savePhoto(request, env);
  if (url.pathname === "/api/wallpapers" && request.method === "POST")
    return createLive(request, env);
  if (url.pathname === "/api/login") return logIn(request, env);
  if (/^\/api\/wallpaper(?=$|\/)/.test(url.pathname)) return ownLive(url, request, env);
  if (url.pathname.startsWith("/w/") && isRead) return liveWallpaper(request, env);
  if (url.pathname.startsWith("/p/") && (isRead || request.method === "DELETE")) {
    return photoWallpaper(request, env);
  }

  if (url.pathname.endsWith(".mp4") && isRead) return filmPart(request, env.FILES);

  return problem(404, "Nothing lives at this address.");
}

async function flatWallpaper(url: URL, request: Request, env: IBindings): Promise<Response> {
  if (url.search.length > 2048) return problem(414, "This link is too long.");

  const parsed = designFromQuery(url.searchParams);

  if (!parsed.ok) return problem(400, parsed.message, parsed.field);

  if (request.method === "HEAD") return wallpaper(null);

  const today = todayFor(parsed.design, request);

  return wallpaper([
    kernel.drawFlat(parsed.design, today, {
      quote: await quoteFor(parsed.design, today, env.QUOTES),
    }),
  ]);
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
