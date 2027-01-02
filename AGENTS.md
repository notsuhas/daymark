# Working on Daymark

Daymark turns a life, a year or a goal into a lock screen wallpaper. A phone downloads the same link every day and gets that day's picture. Read [docs/spec.md](docs/spec.md) before changing behavior.

## This is an alpha

The owner is the only user. Until the owner says otherwise, don't write or keep code for backward compatibility. Rename or remove query parameters, change stored formats and break old links whenever the result is simpler, and delete what you replace. Don't add migrations, fallbacks for old data or support for old links.

## Commands

- `bun install` sets up the workspace and the pre-commit hook.
- `bun run dev` starts the site and the Worker together.
- `bun run check` runs formatting, lint, types, folder sizes, unused code and tests. It has to pass before a commit.
- `bun run test:e2e` runs the browser journeys.
- `bun run update` moves every package, Vite+, the Worker compatibility date and Blood to their newest versions, then runs the checks. The Blood skill comes with the Blood version, so it updates too.
- `bun run fix` formats and applies safe lint fixes.
- Vite+ (`vp`) runs the dev server, build, formatter, linter and type checks. Don't add Vite, Oxlint or Oxfmt separately.

## Where things go

- `packages/core` draws wallpapers. It runs in the Worker and the browser, so it can't import Node, React or Cloudflare modules.
- `apps/web/src/worker` is the Worker. `apps/web/src` is the site.
- `apps/web/src/home` is the front page. The build turns it into HTML, so read [docs/front-page.md](docs/front-page.md) before changing it. `apps/web/src/setup` is the panel where a wallpaper is made.
- `apps/web/src/ui` holds the controls. They are built on UI SDK, so don't add native date, color, range or select inputs. Read `apps/web/node_modules/@ui-sdk/react/docs/llms.txt` before using it, and search `core.md` and `rendering.md` next to it before building a new control.
- `apps/web/film` has the setup films: real recordings of a phone in `recordings/`, and one file per film with its cuts, taps, titles and what the voice says. After changing one, run `bun run --cwd apps/web film`, or add a film's name to make only that one. It needs a Mac with ffmpeg and uv. The first run downloads the voice (350 MB, kept in `~/.cache/daymark-voice`), which then speaks on your computer for free. Keep titles to a few words, because the voice explains the rest.
- `apps/web/src/styles/tokens.css` is the site's one theme. It never changes with the wallpaper.
- `tools/shortcuts` makes the iPhone shortcuts people add. Read [docs/shortcuts.md](docs/shortcuts.md) before changing them, and try a change on a phone or simulator.
- `apps/android` is the Android app that sets the wallpaper each day. It has its own [AGENTS.md](apps/android/AGENTS.md) and commands.
- `apps/web/src/content` holds the site's text and `packages/core/src/words` holds the wallpaper's. Lint rejects text written in components. Everything has to stay ready for translation, so read [docs/languages.md](docs/languages.md) before you add text.
- `packages/core/kernel` is written in Blood. Use the `blood` skill in `.agents/skills/blood` before you change it.
- Group files by domain, with at most 8 files in a folder and 250 lines in a file.

## Rules that are easy to break

- Workers Free allows 10 ms of CPU per request, and most requests hit a cold Worker. Measure CPU on Cloudflare with `cf observability tail`, because local timings are far lower.
- `apps/web/site.config.ts` holds the address, repo and Cloudflare names of this deployment. Never write them anywhere else, because other people host their own copy.
- Links contain birth dates. Never log a request URL or query.
- "Today" depends on the link's time zone. Pass the date in, and never read the clock inside `packages/core`.
- Commits follow Conventional Commits.
- Check every page at 320, 1440 and 3440 pixels wide. Content stays in one centered column.
- Text on the site is short and plain. Say what something does and stop there.
