// Makes the shortcuts for iPhone, signed by Apple so that any iPhone can add them:
//   bun run shortcuts <folder> [--host <ssh host>] [--zone <time zone>]
// Signing needs macOS 27 and an iCloud login. --host signs on another Mac.
import { write } from "bun";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { plist } from "./plist";
import { RECIPES, shortcut } from "./recipes";
import { sign } from "./sign";

const AT_ONCE = 4;
const MINUTE = 60_000;
const NEW_YEAR = Date.UTC(2027, 0, 1);

/** Minutes ahead of UTC on January 1, 2027. */
function offset(timeZone: string): number {
  const local = new Date(NEW_YEAR).toLocaleString("sv", { timeZone });

  return (Date.parse(`${local.replace(" ", "T")}Z`) - NEW_YEAR) / MINUTE;
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { host: { type: "string" }, zone: { type: "string", multiple: true } },
});
const [folder] = positionals;

if (!folder) throw new Error("Say where the files go: bun run shortcuts <folder>");

// An automation's time is stored as an exact moment, so every offset from UTC needs its own file.
const offsets = new Set((values.zone ?? Intl.supportedValuesOf("timeZone")).map(offset));
const files = [...offsets].flatMap((minutes) =>
  RECIPES.map((recipe) => ({
    path: join(folder, String(minutes), `${recipe.name}.shortcut`),
    content: plist(shortcut(recipe, new Date(NEW_YEAR - minutes * MINUTE))),
  })),
);
const queue = files.values();

await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (const { path, content } of queue) {
      await write(path, await sign(content, values.host));
      console.log(path);
    }
  }),
);
