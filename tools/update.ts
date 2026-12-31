// Moves everything the repository depends on to its newest version, then runs every check.
import { $, file, write } from "bun";

const WORKFLOW = ".github/workflows/check.yml";
const WRANGLER = "apps/web/wrangler.jsonc";

async function published(name: string, field: string): Promise<string> {
  const value = (await $`bun info ${name} ${field}`.text()).trim();

  if (!value) throw new Error(`npm has no ${field} for ${name}`);

  return value;
}

/** Vite+ needs the exact Vite it was built with. Bun is pinned to the one running the checks. */
async function updateTools(): Promise<void> {
  const [bun, vitePlus] = await Promise.all([
    published("bun", "version"),
    published("vite-plus", "version"),
  ]);
  const vite = await published(`vite-plus@${vitePlus}`, "dependencies.vite");
  const pins = [
    `packageManager=bun@${Bun.version}`,
    `catalog.vite=${vite}`,
    `catalog.vite-plus=${vitePlus}`,
  ];

  await $`bun pm pkg set ${pins}`;
  await $`bun install`;

  if (Bun.version !== bun) console.log(`Bun ${bun} is out. Run "bun upgrade", then this again.`);
}

/** Actions are used by major version, such as actions/checkout@v6. */
async function updateActions(): Promise<void> {
  const workflow = await file(WORKFLOW).text();
  const names = new Set(
    Array.from(workflow.matchAll(/uses: ([^@\s]+)@/g), ([, name = ""]) => name),
  );
  let updated = workflow;

  for (const name of names) {
    // The page of the latest release has the version at the end of its address.
    const { url } = await fetch(`https://github.com/${name}/releases/latest`);
    const major = /\/tag\/(v\d+)/.exec(url)?.[1];

    if (!major) throw new Error(`${name} has no release with a version`);

    updated = updated.replaceAll(new RegExp(`(?<=uses: ${name}@)\\S+`, "g"), major);
  }

  await write(WORKFLOW, updated);
}

/** Cloudflare changes how Workers behave by date, so the date is a dependency too. */
async function updateWorkerDate(): Promise<void> {
  const config = await file(WRANGLER).text();
  const today = new Date().toISOString().slice(0, 10);
  const dated = config.replace(/(?<="compatibility_date": ")[^"]*/, today);

  await write(WRANGLER, dated);
  await $`bun run --cwd apps/web types`.quiet();
}

await $`bun update --latest --recursive`;
await updateTools();
await updateActions();
await updateWorkerDate();

const blood = await $`bun run --cwd packages/core kernel --update`.nothrow();
const checks = await $`bun run fix && bun run check && bun run build`.nothrow();
const exitCode = blood.exitCode || checks.exitCode;

await $`git --no-pager diff --stat`;
console.log(
  exitCode === 0
    ? 'Everything is up to date. Run "bun run test:e2e", then commit.'
    : "A newer version needs changes here first. The errors are above.",
);
process.exitCode = exitCode;
