const PLACE = "daymark-key";
const KEY = /^#([0-9a-f]{32})$/;

/** The key from a link or a QR code. It's after the #, so it never leaves the browser. */
function keyIn(hash: string): string | undefined {
  return KEY.exec(hash)?.[1];
}

/** Keeps someone logged in. Private windows can refuse, and then it lasts until a refresh. */
export function keepKey(key: string | undefined) {
  try {
    if (key) localStorage.setItem(PLACE, key);
    else localStorage.removeItem(PLACE);
  } catch {
    // The login still works on this page.
  }
}

/** The key of whoever is logged in. One in the address wins, and then leaves the address. */
export function findKept(): string | undefined {
  const given = keyIn(window.location.hash);

  if (given) {
    keepKey(given);
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search,
    );

    return given;
  }

  try {
    return localStorage.getItem(PLACE) ?? undefined;
  } catch {
    return undefined;
  }
}
