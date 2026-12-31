import { defineConfig } from "@playwright/test";
import { createServer } from "node:net";

function freePort(): Promise<string> {
  return new Promise((resolve, reject) => {
    const probe = createServer().once("error", reject);

    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address ? String(address.port) : "";

      probe.close(() => resolve(port));
    });
  });
}

// Every worker loads this file again and has to find the port the first load picked.
const port = (process.env["DAYMARK_E2E_PORT"] ??= await freePort());
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "e2e/tests",
  testMatch: "*.journey.ts",
  outputDir: "node_modules/.cache/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env["CI"]),
  workers: 6,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: "list",
  use: {
    baseURL,
    channel: "chrome",
    locale: "en-US",
    timezoneId: "Europe/Lisbon",
    viewport: { width: 1280, height: 900 },
    trace: "retain-on-failure",
  },
  // The dev server reloads the page when it finds a new dependency, which breaks whatever is running.
  webServer: {
    command: `bun run build && bunx vp preview --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    timeout: 60_000,
  },
});
