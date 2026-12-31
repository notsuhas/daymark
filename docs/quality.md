# Checking Daymark

Run `bun install --frozen-lockfile` from the repository root. Use the Bun version in `package.json` and Node 24 or newer so Vite+ can load the lint plugin written in TypeScript. Installation sets Git’s local hooks path to `.githooks` unless you already have a custom path. In that case, call `.githooks/pre-commit` from your existing hook.

Run `bun run check` before opening a pull request. It runs all checks in parallel, reports each result and fails if any check fails. It leaves source files unchanged. Run `bun run fix` to apply safe lint fixes and format the working tree. Review the diff and run the checks again.

| Command                | Coverage                                                                                                                                                                                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run static`       | Vite+ checks formatting, lint and types in one pass. Lint covers imports, cycles, unsafe assertions, explicit `any`, file length, complexity, naming and spacing. Warnings fail the check. Each file is typed by its own `tsconfig`, so shared code can't use Node and the Worker can't use the DOM. |
| `bun run folders`      | Fails when a source folder holds more than eight files.                                                                                                                                                                                                                                              |
| `bun run analyze`      | Fallow checks unused code and dependencies, cycles and duplication. The glyph generator resolves the Overpass font package dynamically, so Fallow skips that dependency.                                                                                                                             |
| `bun run test`         | Bun runs tests in both workspaces.                                                                                                                                                                                                                                                                   |
| `bun run kernel:check` | Checks the Blood code's format, rules, lint and tests, and that `kernel.wasm` matches its source. Needs LLVM 22. See [the drawing kernel](kernel.md).                                                                                                                                                |

The pre-commit hook runs `bun run static` in a temporary copy of the Git index, and `bun run kernel:check` when the commit touches the kernel. It sees the full staged snapshot, including staged configuration. It leaves unstaged edits and the index alone. Run `git hook run pre-commit` to try it without committing.

On pull requests and pushes to main, GitHub Actions installs from the lockfile and runs the same checks. A second job builds the site and runs the browser tests.

After changing Cloudflare bindings, regenerate their types with `bun run --cwd apps/web types`.

## Tests

A test has to fail when something a person would notice breaks. Don't test defaults, types, constants or what a library does, and don't repeat in a unit test what a browser test already covers.

- Unit tests cover dates, link parsing, layout limits, the PNG itself and what the Worker accepts and refuses. The two drawing codes are compared pixel by pixel.
- `apps/web/e2e` covers what people do on the site, on six screen sizes. Every journey also fails on any error in the console.

## Updating

`bun run update` moves everything to its newest version and then runs the checks and the build. It covers npm packages, Vite+, the Worker's compatibility date, the GitHub Actions, the Blood compiler with its skill, and the Android app when `ANDROID_HOME` is set. If a newer Blood can't compile the kernel, the old one stays.

Run `bun run test:e2e` afterwards and commit the result.

To update Bun, run `bun upgrade` first. The version you run is the one that gets pinned.

## Vite+

[Vite+](https://viteplus.dev) provides the dev server, build, formatter, linter and type checks through one `vp` command. `vite.config.ts` in the root holds the formatting and lint rules, and `apps/web/vite.config.ts` builds the site and Worker. Tests stay on Bun's runner, and packages are still installed with Bun.
