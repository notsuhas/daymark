# Working on Daymark

Daymark turns a life, a year or a goal into a lock screen wallpaper. A phone downloads the same link every day and gets that day's picture. Read [docs/spec.md](docs/spec.md) before changing behavior.

## Commands

- `bun install` sets up the workspace and the pre-commit hook.
- `bun run dev` starts the site and the Worker together.
- `bun run check` runs formatting, lint, types, folder sizes, unused code and tests. It has to pass before a commit.
- `bun run test:e2e` runs the browser journeys.
- `bun run fix` formats and applies safe lint fixes.

## Where things go

- `packages/core` draws wallpapers. It runs in the Worker and the browser, so it can't import Node, React or Cloudflare modules.
- `apps/web/src/worker` is the Worker. `apps/web/src` is the site.
- `apps/web/src/content` holds all user-facing text. Don't write copy inside components.
- Group files by domain, with at most 8 files in a folder and 250 lines in a file.

## Rules that are easy to break

- Workers Free allows 10 ms of CPU per request, and most requests hit a cold Worker. Measure CPU on Cloudflare with `wrangler tail`, because local timings are far lower.
- Links contain birth dates. Never log a request URL or query.
- A link has to keep working for years. Add new query parameters as optional and keep the old ones.
- "Today" depends on the link's time zone. Pass the date in, and never read the clock inside `packages/core`.
- Commits follow Conventional Commits.
- Text on the site is short and plain. Say what something does and stop there.
