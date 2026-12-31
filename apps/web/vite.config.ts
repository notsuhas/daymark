import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { readFile } from "node:fs/promises";
import { defineConfig, lazyPlugins, type Plugin } from "vite-plus";

import { frontPage } from "./scripts/front-page";
import { DEPLOYMENT } from "./site.config";

const filled = (text: string) =>
  text.replaceAll("%URL%", DEPLOYMENT.url).replaceAll("%REPO%", DEPLOYMENT.repo);

/** Writes this deployment's addresses into the page and llms.txt. */
const addresses: Plugin = {
  name: "daymark-addresses",
  applyToEnvironment: ({ name }) => name === "client",
  transformIndexHtml: { order: "pre", handler: filled },
  async generateBundle() {
    const source = filled(await readFile(new URL("llms.txt", import.meta.url), "utf8"));

    this.emitFile({ type: "asset", fileName: "llms.txt", source });
  },
};

export default defineConfig({
  plugins: lazyPlugins(() => [frontPage(), react(), cloudflare(), addresses]),
  // The site's security policy blocks files that are inlined as data: addresses.
  build: { assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});
