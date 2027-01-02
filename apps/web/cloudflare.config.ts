import { bindings, defineConfig } from "cf/config";

import { DEPLOYMENT } from "./site.config.ts";

const { hostname } = new URL(DEPLOYMENT.url);

export default defineConfig({
  worker: {
    name: DEPLOYMENT.worker,
    compatibilityDate: "2026-12-31",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "src/worker/index.ts",
    workersDev: true,
    domains: hostname.endsWith(".workers.dev") ? [] : [hostname],
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*", "/wallpaper.png", "/p/*", "/w/*", "/assets/*.mp4"],
    },
    env: {
      FILES: bindings.assets(),
      QUOTES: bindings.text(DEPLOYMENT.quotes),
      STORAGE: bindings.r2({ name: DEPLOYMENT.storage }),
      LOGINS: bindings.rateLimit({ namespace: "4102", simple: { limit: 20, period: 60 } }),
      UPLOADS: bindings.rateLimit({ namespace: "4101", simple: { limit: 5, period: 60 } }),
    },
    // Links hold birth dates, so requests are never logged or traced. Only errors are.
    observability: {
      enabled: true,
      logs: { enabled: true, invocationLogs: false },
      traces: { enabled: false },
    },
  },
});
