const PLACE = "daymark-photos";
const PATH = /^\/p\/[0-9a-f]{32}\.png$/;

/** Photo wallpapers made in this browser, so they can still be deleted after a refresh. */
export function keptUploads(): string[] {
  try {
    const paths: unknown = JSON.parse(localStorage.getItem(PLACE) ?? "[]");

    return Array.isArray(paths) ? paths.filter((path) => PATH.test(String(path))).map(String) : [];
  } catch {
    return [];
  }
}

export function keepUploads(paths: readonly string[]) {
  try {
    localStorage.setItem(PLACE, JSON.stringify(paths));
  } catch {
    // Private windows can refuse. The list then lasts as long as the page.
  }
}
