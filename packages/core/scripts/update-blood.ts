import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { bloodOf, buildKernel, Pin, PIN, readPin, RELEASES, type TPin } from "./blood";
import { checkKernel, formatKernel } from "./check-kernel";

const LATEST = `${RELEASES}/latest/download/SHA256SUMS.txt`;

/** Reads the version and the checksum of each archive from the list that comes with a release. */
export function pinOf(checksums: string): TPin {
  const archives = [...checksums.matchAll(/^(\w+) [ *]blood-([\d.]+)-(\w+-\w+)\.tar\.gz$/gm)];

  return Pin.parse({
    version: archives[0]?.[2],
    sha256: Object.fromEntries(archives.map(([, sha256, , host]) => [host, sha256])),
  });
}

/**
 * Moves to the newest Blood. Everything is tried on a copy of the kernel first, so when the new
 * version can't compile it or a check fails, nothing here changes.
 */
export async function updateBlood(kernel: string, wasmFile: string): Promise<void> {
  const [current, response] = await Promise.all([readPin(), fetch(LATEST)]);

  if (!response.ok) throw new Error(`${LATEST} answered ${response.status}`);

  const latest = pinOf(await response.text());

  if (Bun.semver.order(latest.version, current.version) <= 0) {
    console.log(`Blood ${current.version} is the newest version`);

    return;
  }

  const versions = `Blood ${current.version} to ${latest.version}`;
  const notes = `${RELEASES}/tag/v${latest.version}`;
  const folder = await mkdtemp(join(tmpdir(), "daymark-blood-"));

  console.log(`Trying ${versions}. Its notes are at ${notes}`);

  try {
    const copy = join(folder, "kernel");
    const blood = await bloodOf(latest);

    await cp(kernel, copy, { recursive: true });

    // Blood ships rewrites for the syntax and names each version changes.
    const move = ["--from", current.version, "--to", latest.version];

    console.log(await blood(["rewrite", ...move, "--apply", "--allow-dirty"], copy));
    await formatKernel(copy);

    const wasm = await buildKernel(blood, copy);

    if (!(await checkKernel(blood, copy, wasm))) throw new Error("The kernel checks failed");

    await cp(copy, kernel, { recursive: true });
    await Bun.write(wasmFile, wasm);
    await Bun.write(PIN, `${JSON.stringify(latest, null, 2)}\n`);
    console.log(`Moved ${versions}. kernel.wasm is ${wasm.length} bytes`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    throw new Error(`${message}\nStayed on Blood ${current.version}. Nothing changed`, {
      cause: error,
    });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
