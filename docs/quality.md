# Checking Daymark

Run `bun install --frozen-lockfile` from the repository root. Use Bun 1.4.5 and Node 24 or newer so Oxlint can load the TypeScript plugin. Installation sets Git’s local hooks path to `.githooks` unless you already have a custom path. In that case, call `.githooks/pre-commit` from your existing hook.

Run `bun run check` before opening a pull request. It runs all checks in parallel, reports each result and fails if any check fails. It leaves source files unchanged. Run `bun run fix` to apply safe lint fixes and format the working tree. Review the diff and run the checks again.

| Command                 | Coverage                                                                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bun run format:check`  | Oxfmt checks formatting.                                                                                                                                                 |
| `bun run lint`          | Type-aware Oxlint checks imports, cycles, unsafe assertions, explicit `any`, file length, complexity, naming and spacing. Warnings fail the check.                       |
| `bun run folders`       | Fails when a source folder holds more than eight files.                                                                                                                  |
| `bun run types:core`    | Shared code uses web APIs available in a worker, without ambient Node or Bun types.                                                                                      |
| `bun run types:browser` | React and browser code uses DOM and Vite types.                                                                                                                          |
| `bun run types:worker`  | The Worker uses Node and generated Cloudflare types. Regenerate them with `bun run --cwd apps/web types` after changing bindings.                                        |
| `bun run types:tools`   | Bun checks, scripts, build configuration and tests use Bun types.                                                                                                        |
| `bun run analyze`       | Fallow checks unused code and dependencies, cycles and duplication. The glyph generator resolves the Overpass font package dynamically, so Fallow skips that dependency. |
| `bun run test`          | Bun runs tests in both workspaces.                                                                                                                                       |

The pre-commit hook checks formatting and lint in a temporary copy of the Git index. It sees the full staged snapshot, including staged configuration. It leaves unstaged edits and the index alone. Run `git hook run pre-commit` to try it without committing.

On pull requests and pushes to main, GitHub Actions installs from the lockfile, runs the same checks and builds the app.
