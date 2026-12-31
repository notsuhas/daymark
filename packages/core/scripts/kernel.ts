// Compiles the Blood kernel. --check runs its checks, --fix formats it and --update moves to the
// newest Blood.
import { join } from "node:path";

import { bloodOf, buildKernel, readPin } from "./blood";
import { checkKernel, formatKernel } from "./check-kernel";
import { updateBlood } from "./update-blood";

const KERNEL = join(import.meta.dir, "../kernel");
const WASM = join(import.meta.dir, "../src/kernel/kernel.wasm");

async function build(): Promise<void> {
  const wasm = await buildKernel(await bloodOf(await readPin()), KERNEL);

  await Bun.write(WASM, wasm);
  console.log(`kernel.wasm is ${wasm.length} bytes`);
}

async function check(): Promise<void> {
  const blood = await bloodOf(await readPin());

  if (!(await checkKernel(blood, KERNEL, await Bun.file(WASM).bytes()))) process.exitCode = 1;
}

async function fix(): Promise<void> {
  for (const path of await formatKernel(KERNEL)) console.log(`Formatted ${path}`);
}

const [flag = "", ...rest] = process.argv.slice(2);
const command = {
  "": build,
  "--check": check,
  "--fix": fix,
  "--update": () => updateBlood(KERNEL, WASM),
}[flag];

try {
  if (!command || rest.length > 0) throw new Error("Use one of --check, --fix and --update");

  await command();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
