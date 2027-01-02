const MAX_BODY = 16_384;

/** The JSON of a request, or undefined when it's too long or isn't JSON. */
export async function bodyOf(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return undefined;

  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export function fieldOf(body: unknown, name: string): unknown {
  return typeof body === "object" && body !== null
    ? new Map<string, unknown>(Object.entries(body)).get(name)
    : undefined;
}
