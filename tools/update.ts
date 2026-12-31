// Moves everything the repository depends on to its newest version, then runs every check.
import { $, file, Glob, write } from "bun";

const ANDROID = "apps/android";
const WORKER = "apps/web/cloudflare.config.ts";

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
  for await (const path of new Glob(".github/workflows/*.yml").scan({ dot: true })) {
    let workflow = await file(path).text();
    const uses = workflow.matchAll(/uses: ([^/\s]+\/[^/@\s]+)([^@\s]*)@/g);

    for (const [, repo = "", folder = ""] of uses) {
      // The page of the latest release has the version at the end of its address.
      const { url } = await fetch(`https://github.com/${repo}/releases/latest`);
      const major = /\/tag\/(v\d+)/.exec(url)?.[1];

      if (!major) throw new Error(`${repo} has no release with a version`);

      workflow = workflow.replaceAll(new RegExp(`(?<=uses: ${repo}${folder}@)\\S+`, "g"), major);
    }

    await write(path, workflow);
  }
}

/** Cloudflare changes how Workers behave by date, so the date is a dependency too. */
async function updateWorkerDate(): Promise<void> {
  const config = await file(WORKER).text();
  const today = new Date().toISOString().slice(0, 10);
  const dated = config.replace(/(?<=compatibilityDate: ")[^"]*/, today);

  await write(WORKER, dated);
  await $`bun run --cwd apps/web types`.quiet();
}

await $`bun update --latest --recursive`;
await updateTools();
await updateActions();
await updateWorkerDate();

// The letters of the wallpaper and the Android app's font come from packages that may have changed.
await $`bun run --cwd packages/core text`.quiet();
await $`bun run --cwd apps/web android-font`.quiet();

const blood = await $`bun run --cwd packages/core kernel --update`.nothrow();
const checks = await $`bun run fix && bun run check && bun run build`.nothrow();
// The Android app needs Google's SDK, which not everyone has.
const android = process.env["ANDROID_HOME"]
  ? await $`./update`.cwd(ANDROID).nothrow()
  : await $`echo "Skipped the Android app, because ANDROID_HOME isn't set."`;
const exitCode = blood.exitCode || checks.exitCode || android.exitCode;

await $`git --no-pager diff --stat`;
console.log(
  exitCode === 0
    ? 'Everything is up to date. Run "bun run test:e2e", then commit.'
    : "A newer version needs changes here first. The errors are above.",
);
process.exitCode = exitCode;
