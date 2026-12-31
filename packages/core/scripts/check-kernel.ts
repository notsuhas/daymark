import { join } from "node:path";

import { buildKernel, type TBlood } from "./blood";
import { formatBlood, layoutProblems, problemsIn } from "./kernel-source";

interface IFile {
  path: string;
  text: string;
}

async function filesIn(source: string): Promise<IFile[]> {
  const paths = await Array.fromAsync(new Bun.Glob("**/*.blood").scan(source));

  if (paths.length === 0) throw new Error(`${source} has no Blood files`);

  return Promise.all(
    paths
      .toSorted()
      .map(async (path) => ({ path, text: await Bun.file(join(source, path)).text() })),
  );
}

/** Formats every Blood file in a folder and returns the ones that changed. */
export async function formatKernel(source: string): Promise<string[]> {
  const files = await filesIn(source);
  const changed = files.filter(({ text }) => formatBlood(text) !== text);

  await Promise.all(
    changed.map(({ path, text }) => Bun.write(join(source, path), formatBlood(text))),
  );

  return changed.map(({ path }) => path);
}

function report(problems: string[], success: string): string {
  if (problems.length > 0) throw new Error(problems.join("\n"));

  return success;
}

/**
 * Checks the format, rules, lint and tests of the kernel in a folder, and that it compiles to
 * `committed`. Prints a line for each and returns whether all of them passed.
 */
export async function checkKernel(
  blood: TBlood,
  source: string,
  committed: Uint8Array,
): Promise<boolean> {
  const files = await filesIn(source);
  const steps: Record<string, () => string | Promise<string>> = {
    format: () =>
      report(
        files
          .filter(({ text }) => formatBlood(text) !== text)
          .map(
            ({ path }) => `${path} isn't formatted. Run bun run --cwd packages/core kernel --fix`,
          ),
        `${files.length} files are formatted`,
      ),
    rules: () =>
      report(
        [
          ...layoutProblems(files.map(({ path }) => path)),
          ...files.flatMap(({ path, text }) =>
            problemsIn(text).map(({ line, message }) => `${path}:${line} ${message}`),
          ),
        ],
        "names, sizes and parameters are fine",
      ),
    async lint() {
      const output = await blood(["lint", "--dead"], source);

      // Blood only fails on warnings. Its advice has to be followed here too.
      if (!output.includes("ok: 0 lint findings")) throw new Error(output);

      return "no type errors, lint findings or unused code";
    },
    async test() {
      const output = await blood(["test", "--engine", "vm"], source);

      return output.split("\n").at(-1) ?? "";
    },
    async build() {
      const wasm = await buildKernel(blood, source);

      if (!Buffer.from(wasm).equals(committed))
        throw new Error("kernel.wasm isn't up to date. Run bun run --cwd packages/core kernel");

      return `kernel.wasm matches its source, ${wasm.length} bytes`;
    },
  };
  const results = await Promise.all(
    Object.entries(steps).map(async ([name, step]) => {
      const started = performance.now();
      const print = (text: string) => console.log(text.replace(/^/gm, `${name.padEnd(6)} | `));

      try {
        print(`${await step()} (${Math.round(performance.now() - started)} ms)`);

        return true;
      } catch (error) {
        print(`FAILED ${error instanceof Error ? error.message : String(error)}`);

        return false;
      }
    }),
  );

  return results.every(Boolean);
}
