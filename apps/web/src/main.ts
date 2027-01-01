import { watchForLinks } from "./home/edit/edit-link";
import { startHome } from "./home/live";
import { watchForFilm } from "./setup/film/watch";
import { watchForPanel } from "./setup/open-panel";

startHome();
watchForPanel();
watchForFilm();
watchForLinks();
