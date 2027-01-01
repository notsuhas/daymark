const PLAYER = "dialog.film-player";

/** Plays the film while it's open. It's listened for here because these events don't bubble. */
function follow(event: Event) {
  if (!(event.target instanceof Element) || !event.target.matches(PLAYER)) return;

  const film = event.target.querySelector("video");

  if (!event.target.matches(":popover-open")) film?.pause();
  // A browser that won't start it by itself still shows the play button.
  else film?.play().catch(() => undefined);
}

/** Escape closes the film, and leaves the panel behind it open. */
function keepPanel(event: KeyboardEvent) {
  if (event.key === "Escape" && document.querySelector(`${PLAYER}:popover-open`)) {
    event.stopPropagation();
  }
}

export function watchForFilm() {
  document.addEventListener("toggle", follow, true);
  window.addEventListener("keydown", keepPanel, true);
}
