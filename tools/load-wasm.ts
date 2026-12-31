// Lets tests import .wasm files as compiled modules, the way Cloudflare does.
import { plugin } from "bun";
import { readFileSync } from "node:fs";

plugin({
  name: "wasm",
  setup(build) {
    build.onLoad({ filter: /\.wasm$/ }, ({ path }) => ({
      exports: { default: new WebAssembly.Module(readFileSync(path)) },
      loader: "object",
    }));
  },
});
