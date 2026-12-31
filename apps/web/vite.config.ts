import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), cloudflare()],
  // The site's security policy blocks files that are inlined as data: addresses.
  build: { assetsInlineLimit: 0 },
});
