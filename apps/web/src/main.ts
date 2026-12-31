import { watchForLinks } from "./home/edit/edit-link";
import { startHome } from "./home/live";
import { watchForPanel } from "./setup/open-panel";

startHome();
watchForPanel();
watchForLinks();
