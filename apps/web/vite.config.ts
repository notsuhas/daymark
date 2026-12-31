import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { readFile } from "node:fs/promises";
import { defineConfig, lazyPlugins, type Plugin } from "vite-plus";

import { frontPage } from "./scripts/front-page";
import { DEPLOYMENT } from "./site.config";

const filled = (text: string) =>
  text.replaceAll("%URL%", DEPLOYMENT.url).replaceAll("%REPO%", DEPLOYMENT.repo);

/** Android reads this file to check that the app may open links to this site. */
const appLinks = [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: DEPLOYMENT.androidApp,
      sha256_cert_fingerprints: [DEPLOYMENT.androidKey],
    },
  },
];

/** Writes this deployment's addresses into the page, llms.txt and the file for Android. */
const addresses: Plugin = {
  name: "daymark-addresses",
  applyToEnvironment: ({ name }) => name === "client",
  transformIndexHtml: { order: "pre", handler: filled },
  async generateBundle() {
    const source = filled(await readFile(new URL("llms.txt", import.meta.url), "utf8"));

    this.emitFile({ type: "asset", fileName: "llms.txt", source });
    this.emitFile({
      type: "asset",
      fileName: ".well-known/assetlinks.json",
      source: JSON.stringify(appLinks),
    });
  },
};

export default defineConfig({
  plugins: lazyPlugins(() => [frontPage(), react(), cloudflare(), addresses]),
  // The site's security policy blocks files that are inlined as data: addresses.
  build: { assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});
