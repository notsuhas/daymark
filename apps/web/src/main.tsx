import "@fontsource-variable/instrument-sans";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@ui-sdk/core/layer.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/ui/index.css";
import "./styles/phone.css";
import "./styles/home.css";
import "./styles/setup.css";
import { App } from "./app";

const root = document.getElementById("root");

if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
