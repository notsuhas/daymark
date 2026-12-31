// Fails when a source folder holds too many files, which means it needs splitting by domain.
import { Glob } from "bun";
import { dirname } from "node:path";

const MAX_FILES = 8;
const counts = new Map<string, number>();

for await (const file of new Glob("{apps,packages}/*/src/**/*.{ts,tsx,css}").scan(".")) {
  if (file.endsWith(".d.ts")) continue;

  const folder = dirname(file);

  counts.set(folder, (counts.get(folder) ?? 0) + 1);
}

if (counts.size === 0) throw new Error("No source folders found. Run this from the repo root.");

const crowded = [...counts].filter(([, count]) => count > MAX_FILES);

for (const [folder, count] of crowded) {
  console.error(`${folder} has ${count} files. Split it by domain, ${MAX_FILES} at most.`);
}

process.exitCode = crowded.length > 0 ? 1 : 0;
