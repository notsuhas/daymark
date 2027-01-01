import { FILM } from "../../content";
import { CloseIcon, PlayIcon } from "../../ui/icons";
import poster from "./iphone.jpg";
import film from "./iphone.mp4";

const LENGTH = "1:10";

/** Opens the film of the setup on iPhone. The browser does that, and `watch.ts` starts it. */
export function FilmCard(props: { id: string }) {
  const { id } = props;

  return (
    <div className="film">
      <button type="button" className="film-card" popoverTarget={id}>
        <span className="film-phone">
          <img src={poster} alt="" width={720} height={1280} loading="lazy" />
        </span>
        <span className="film-play">
          <PlayIcon />
        </span>
        <span className="film-text">
          <strong>{FILM.title}</strong>
          <span>{FILM.detail}</span>
        </span>
        <span className="film-length">{LENGTH}</span>
      </button>
      <dialog id={id} className="film-player" popover="auto" aria-label={FILM.title} data-no-drag>
        <video src={film} poster={poster} preload="none" controls playsInline muted />
        <button
          type="button"
          className="film-close"
          aria-label={FILM.close}
          popoverTarget={id}
          popoverTargetAction="hide"
        >
          <CloseIcon />
        </button>
      </dialog>
    </div>
  );
}
