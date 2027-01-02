import { pageAt } from "../opener";

const SAVED_PATH = /^\/w\/[0-9a-f]{32}\.png$/;
const PHOTO_PATH = /^\/p\/[^/]+$/;
/** What a design without a time zone is called in the setup page's address. */
const FOLLOW_PHONE = "auto";

type TEdit = { address: string } | { problem: "photo" | "unknown" };

/**
 * Turns the link of a wallpaper into the address where its design can be changed. Both hold the
 * same fields. The link stays in the browser, because it can contain a birthday.
 */
export function editOf(text: string): TEdit {
  const link = text.trim();
  const full = /^https?:\/\//i.test(link) ? link : `https://${link}`;

  if (!URL.canParse(full)) return { problem: "unknown" };

  const { pathname, searchParams: query, search, hash } = new URL(full);

  if (PHOTO_PATH.test(pathname)) return { problem: "photo" };
  // The key after the # opens the wallpaper, and never leaves the browser.
  if (SAVED_PATH.test(pathname)) return { address: `/mine${hash}` };
  // Someone copied the address of this site's own design page.
  if (pageAt(pathname)) return { address: `${pathname}${search}${hash}` };

  const cal = query.get("cal") ?? "";

  if (pathname !== "/wallpaper.png" || cal === "mine" || !pageAt(`/${cal}`))
    return { problem: "unknown" };

  query.delete("cal");
  query.delete("lang");
  if (!query.has("tz")) query.set("tz", FOLLOW_PHONE);

  return { address: `/${cal}?${query}` };
}

/** Listens to the form on the front page. */
export function watchForLinks() {
  const form = document.querySelector<HTMLFormElement>("#edit form");
  const field = form?.querySelector("input");

  if (!form || !field) return;

  const show = (problem?: string) => {
    field.setAttribute("aria-invalid", String(problem !== undefined));

    for (const note of form.querySelectorAll<HTMLElement>("[data-problem]"))
      note.hidden = note.dataset["problem"] !== problem;
  };

  field.addEventListener("input", () => show());
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const edit = editOf(field.value);

    if ("address" in edit) {
      window.location.assign(edit.address);

      return;
    }

    show(edit.problem);
    field.focus();
  });
}
