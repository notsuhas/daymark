// Compiles kernel/*.blood to WebAssembly. With --check, only compares the result to the committed one.
import { createHash } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Blood changes a lot between versions, so the compiler is pinned by its checksum. */
const VERSION = "0.0.28";
const ARCHIVES: Record<string, { name: string; sha256: string } | undefined> = {
  "darwin-arm64": {
    name: "macos-arm64",
    sha256: "67037f4b13d6e8eacfd9f320dac2a02f9f6fe393263bed06d02ba281db2d9ee1",
  },
  "linux-arm64": {
    name: "linux-arm64",
    sha256: "657610f36a2c0b04148a651f2f1308f58ef304e11f2991a4b7e0ad2207db1bce",
  },
  "linux-x64": {
    name: "linux-x86_64",
    sha256: "6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b",
  },
};
const LINKER = "LLD 22";
const CORE = join(import.meta.dir, "..");
const COMMITTED = join(CORE, "src/kernel/kernel.wasm");
const linker = process.env.BLOOD_WASM_LD ?? "wasm-ld";

async function run(command: string[], cwd = CORE, env = {}): Promise<string> {
  const child = Bun.spawn(command, {
    cwd,
    env: { ...process.env, ...env },
    stdout: "pipe",
    stderr: "inherit",
  });
  const output = await new Response(child.stdout).text();

  if ((await child.exited) !== 0) throw new Error(`${command[0]} failed\n${output}`);

  return output;
}

async function compiler(folder: string): Promise<string> {
  const archive = ARCHIVES[`${process.platform}-${process.arch}`];

  if (!archive) throw new Error(`Blood has no compiler for ${process.platform} ${process.arch}`);

  const file = `blood-${VERSION}-${archive.name}.tar.gz`;
  const url = `https://github.com/anomalyco/blood/releases/download/v${VERSION}/${file}`;
  const response = await fetch(url);

  if (!response.ok) throw new Error(`${url} answered ${response.status}`);

  const bytes = new Uint8Array(await response.arrayBuffer());

  if (createHash("sha256").update(bytes).digest("hex") !== archive.sha256)
    throw new Error(`${file} has the wrong checksum`);

  await Bun.write(join(folder, file), bytes);
  await run(["tar", "-xzf", file], folder);

  const [found] = await Array.fromAsync(new Bun.Glob("**/blood").scan(folder));

  if (!found) throw new Error(`${file} has no compiler in it`);

  return join(folder, found);
}

if (!(await run([linker, "--version"])).includes(LINKER))
  throw new Error(`Install ${LINKER} and point BLOOD_WASM_LD at its wasm-ld`);

const folder = await mkdtemp(join(tmpdir(), "daymark-kernel-"));

try {
  const blood = await compiler(folder);
  const built = join(folder, "kernel.wasm");

  await run(
    [
      blood,
      "build",
      "daymark.kernel.draw",
      "-o",
      built,
      "--emit",
      "cdylib",
      "--target",
      "wasm32-unknown-unknown",
      "--opt",
      "z",
      "--lto",
      "full",
    ],
    join(CORE, "kernel"),
    {
      BLOOD_TOOLCHAIN: "local",
      BLOOD_CACHE_DIR: join(folder, "cache"),
      BLOOD_WASM_LD: Bun.which(linker) ?? linker,
    },
  );

  const wasm = await Bun.file(built).bytes();

  if (!process.argv.includes("--check")) await Bun.write(COMMITTED, wasm);
  else if (!Buffer.from(wasm).equals(await Bun.file(COMMITTED).bytes()))
    throw new Error("kernel.wasm doesn't match its source. Run bun run --cwd packages/core kernel");

  console.log(`kernel.wasm is ${wasm.length} bytes`);
} finally {
  await rm(folder, { recursive: true, force: true });
}
