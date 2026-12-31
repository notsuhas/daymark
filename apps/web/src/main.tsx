import "@fontsource-variable/overpass";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app";
import "./styles/base.css";
import "./styles/controls.css";
import "./styles/hero.css";
import "./styles/phone.css";
import "./styles/studio.css";
import "./styles/page.css";

const root = document.getElementById("root");

if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
