import { dayInTimeZone, type TDay, type TDesign } from "@daymark/core";

export function problem(status: number, message: string, field?: string): Response {
  return Response.json({ message, field }, { status, headers: { "cache-control": "no-store" } });
}

/** The image changes every day under the same link, so nothing along the way may keep a copy. */
export function wallpaper(parts: Uint8Array[] | null): Response {
  const body =
    parts &&
    new Blob(
      parts.map((part) =>
        part.buffer instanceof ArrayBuffer
          ? new Uint8Array(part.buffer, part.byteOffset, part.byteLength)
          : new Uint8Array(part),
      ),
    );

  return new Response(body, {
    headers: {
      "content-type": "image/png",
      "content-disposition": 'inline; filename="daymark.png"',
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-robots-tag": "noindex",
    },
  });
}

/** Phones ask at midnight exactly, and the clock of one can be a little ahead of this one. */
const EARLY = 60_000;

/** Uses the design's time zone, or the caller's location for links written by hand. */
export function todayFor(design: TDesign, request?: Request): TDay {
  const located = request?.cf?.timezone;
  const timeZone = design.tz ?? (typeof located === "string" ? located : "UTC");

  return dayInTimeZone(new Date(Date.now() + EARLY), timeZone);
}
