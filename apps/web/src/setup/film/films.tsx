import { FILM, type TMethod } from "../../content";
import { CloseIcon, PlayIcon } from "../../ui/icons";
import android from "./android/film.mp4";
import androidPoster from "./android/poster.jpg";
import androidWords from "./android/words.vtt?no-inline";
import iphone26 from "./iphone-26/film.mp4";
import iphone26Poster from "./iphone-26/poster.jpg";
import iphone26Words from "./iphone-26/words.vtt?no-inline";
import iphone27 from "./iphone-27/film.mp4";
import iphone27Poster from "./iphone-27/poster.jpg";
import iphone27Words from "./iphone-27/words.vtt?no-inline";
import LENGTHS from "./lengths.json";

const FILMS = {
  "iphone-27": { film: iphone27, poster: iphone27Poster, words: iphone27Words },
  "iphone-26": { film: iphone26, poster: iphone26Poster, words: iphone26Words },
  android: { film: android, poster: androidPoster, words: androidWords },
} as const;

const FILMS_OF: Readonly<Record<TMethod, readonly (keyof typeof FILMS)[]>> = {
  shortcuts: ["iphone-27", "iphone-26"],
  app: ["android"],
  macrodroid: [],
};

interface IFilms {
  method: TMethod;
  /** Keeps the players of the front page and the panel apart. */
  place: "guide" | "panel";
}

/** The recordings of a setup. The browser opens them, and `watch.ts` starts them. */
export function Films({ method, place }: IFilms) {
  const names = FILMS_OF[method];

  if (names.length === 0) return null;

  return (
    <div className="films">
      {names.map((name) => (
        <Film key={name} name={name} id={`${place}-${name}`} />
      ))}
    </div>
  );
}

function Film({ name, id }: { name: keyof typeof FILMS; id: string }) {
  const { film, poster, words } = FILMS[name];
  const title = FILM.titles[name];

  return (
    <div>
      <button type="button" className="film-card" popoverTarget={id}>
        <span className="film-play">
          <PlayIcon />
        </span>
        <span className="film-text">
          <strong>{title}</strong>
          <span>{LENGTHS[name]}</span>
        </span>
        <span className={name === "android" ? "film-phone film-phone-android" : "film-phone"}>
          <img src={poster} alt="" width={720} height={1280} loading="lazy" />
        </span>
      </button>
      <dialog id={id} className="film-player" popover="auto" aria-label={title} data-no-drag>
        <video src={film} poster={poster} preload="none" controls playsInline>
          <track kind="captions" src={words} srcLang={FILM.language} label={FILM.captions} />
        </video>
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
