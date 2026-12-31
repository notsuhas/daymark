import { calendarOf, OPENER } from "../home/opener";

const HOME = "/";
/** Pointing at one of these means the panel is probably wanted soon. */
const SIGNS = `${OPENER}, a[href="#calendars"]`;

let loading: Promise<void> | undefined;
let problem: Element | null | undefined;

function hideProblem() {
  problem?.remove();
  problem = undefined;
}

function showProblem() {
  hideProblem();
  if (window.location.pathname === HOME) return;

  // The page brings the message along, because this script holds no text.
  const message = document.querySelector<HTMLTemplateElement>("template#load-problem");

  if (message) document.body.append(message.content.cloneNode(true));

  problem = document.querySelector("p.load-problem");
  problem?.querySelector("a")?.setAttribute("href", window.location.href);
}

/** The panel is most of the site's code, so it loads at the first sign that it's wanted. */
function load(): Promise<void> {
  loading ??= import("../panel").then(
    ({ mountPanel }) => {
      // From here on the panel follows the buttons and the address itself.
      document.removeEventListener("click", open);
      window.removeEventListener("popstate", follow);
      hideProblem();
      mountPanel();
    },
    () => {
      // Opening it again tries again.
      loading = undefined;
      showProblem();
    },
  );

  return loading;
}

function open(event: MouseEvent) {
  const calendar = calendarOf(event);

  if (!calendar) return;

  event.preventDefault();
  // Safari doesn't focus a button that's clicked, and closing the panel returns to what had focus.
  if (event.target instanceof HTMLElement) event.target.focus({ preventScroll: true });

  window.history.pushState(null, "", `/${calendar}`);
  void showWait(event.target, load());
}

/** On a slow connection the panel takes a moment, so the button shows that it was heard. */
async function showWait(button: EventTarget | null, loaded: Promise<void>) {
  if (!(button instanceof HTMLElement)) return;

  button.ariaBusy = "true";
  await loaded;
  button.ariaBusy = null;
}

/** Back and Forward can lead to a calendar before the panel has loaded. */
function follow() {
  if (window.location.pathname === HOME) hideProblem();
  else void load();
}

export function watchForPanel() {
  const prepare = ({ target }: Event) => {
    if (target instanceof Element && target.closest(SIGNS)) void load();
  };

  // Loading takes over a second on a slow phone, so it starts when a button comes into view.
  const inView = new IntersectionObserver((entries) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;

    inView.disconnect();
    void load();
  });

  for (const button of document.querySelectorAll(OPENER)) inView.observe(button);

  document.addEventListener("pointerover", prepare, { passive: true });
  document.addEventListener("focusin", prepare);
  document.addEventListener("click", open);
  window.addEventListener("popstate", follow);
  follow();
}
