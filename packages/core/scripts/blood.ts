// Downloads the pinned Blood compiler, finds LLVM and runs them. `blood.json` holds the pin.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { z } from "zod";

export const RELEASES = "https://github.com/anomalyco/blood/releases";
const SHA256 = z.string().regex(/^[0-9a-f]{64}$/);

/** Blood breaks compatibility between versions, so every archive is pinned by its checksum. */
export const Pin = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  sha256: z.object({ "macos-arm64": SHA256, "linux-arm64": SHA256, "linux-x86_64": SHA256 }),
});

export type TPin = z.infer<typeof Pin>;

const HOSTS: Record<string, keyof TPin["sha256"] | undefined> = {
  "darwin-arm64": "macos-arm64",
  "linux-arm64": "linux-arm64",
  "linux-x64": "linux-x86_64",
};

/** Clang and the linker write part of the module, so another version gives other bytes. */
const LLVM = 22;
const CACHE = join(process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "daymark");

export const PIN = join(import.meta.dir, "blood.json");

export const readPin = async (): Promise<TPin> => Pin.parse(await Bun.file(PIN).json());

/** Runs a command and returns what it printed. Throws the same text if it fails. */
async function run(command: string[], cwd = import.meta.dir, env = {}): Promise<string> {
  const child = Bun.spawn(command, {
    cwd,
    env: { ...process.env, ...env },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [out, err] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ]);
  const output = (out + err).trim();

  if ((await child.exited) !== 0) throw new Error(output || `${command.join(" ")} failed`);

  return output;
}

async function download({ version, sha256 }: TPin, host: keyof TPin["sha256"], folder: string) {
  const file = `blood-${version}-${host}.tar.gz`;
  const url = `${RELEASES}/download/v${version}/${file}`;

  console.log(`Downloading ${file}`);

  const response = await fetch(url);

  if (!response.ok) throw new Error(`${url} answered ${response.status}`);

  const bytes = new Uint8Array(await response.arrayBuffer());

  if (createHash("sha256").update(bytes).digest("hex") !== sha256[host])
    throw new Error(`${file} has the wrong checksum`);

  await mkdir(CACHE, { recursive: true });

  // Unpacked next to its final place, so a download that stops halfway is never used.
  const partial = await mkdtemp(join(CACHE, "partial-"));

  try {
    await Bun.write(join(partial, file), bytes);
    await run(["tar", "-xzf", file], partial);
    await rm(join(partial, file));
    await rename(partial, folder).catch((error: unknown) => {
      // Another run may have finished first.
      if (!existsSync(folder)) throw error;
    });
  } finally {
    await rm(partial, { recursive: true, force: true });
  }
}

/** Finds a tool of the pinned LLVM. Linux adds the version to the name, and Homebrew has a folder. */
async function llvmTool(name: string, formula: string): Promise<string> {
  const path = Bun.which(
    process.platform === "darwin"
      ? `/opt/homebrew/opt/${formula}@${LLVM}/bin/${name}`
      : `${name}-${LLVM}`,
  );

  if (path && (await run([path, "--version"])).match(/(?:version|LLD) (\d+)\./)?.[1] === `${LLVM}`)
    return path;

  throw new Error(
    [
      `${name} from LLVM ${LLVM} is missing. The kernel can't be built without it.`,
      `  macOS: brew install lld@${LLVM}`,
      `  Debian and Ubuntu: add https://apt.llvm.org, then apt install clang-${LLVM} lld-${LLVM}`,
    ].join("\n"),
  );
}

export type TBlood = (args: string[], cwd: string, env?: Record<string, string>) => Promise<string>;

/** Returns a function that runs this version of Blood. It is only downloaded the first time. */
export async function bloodOf(pin: TPin): Promise<TBlood> {
  const host = HOSTS[`${process.platform}-${process.arch}`];

  if (!host) throw new Error(`Blood has no compiler for ${process.platform} ${process.arch}`);

  const folder = join(CACHE, `blood-${pin.version}-${pin.sha256[host].slice(0, 12)}`);

  if (!existsSync(folder)) await download(pin, host, folder);

  return (args, cwd, env) =>
    run([join(folder, "blood"), ...args], cwd, {
      BLOOD_TOOLCHAIN: "local",
      BLOOD_CACHE_DIR: join(folder, "cache"),
      ...env,
    });
}

/** Compiles the kernel in a folder to WebAssembly. */
export async function buildKernel(blood: TBlood, source: string): Promise<Uint8Array> {
  const [clang, wasmLd] = await Promise.all([
    llvmTool("clang", "llvm"),
    llvmTool("wasm-ld", "lld"),
  ]);
  const folder = await mkdtemp(join(CACHE, "build-"));
  const built = join(folder, "kernel.wasm");
  const target = ["--emit", "cdylib", "--target", "wasm32-unknown-unknown"];
  const size = ["--opt", "z", "--lto", "full"];

  try {
    await blood(["build", "daymark.kernel.draw", "-o", built, ...target, ...size], source, {
      BLOOD_CC: clang,
      BLOOD_WASM_LD: wasmLd,
    });

    return await Bun.file(built).bytes();
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
