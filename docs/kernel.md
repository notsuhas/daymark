# The drawing kernel

The Worker draws with a small WebAssembly module written in [Blood](https://github.com/anomalyco/blood). For a flat wallpaper, TypeScript decides what goes where and describes it as a list of numbers. The kernel turns that list into a finished PNG in one call.

A photo wallpaper is prepared in the browser, as pieces of a PNG for every way a row of marks can look. Each day the Worker picks the right pieces, and the kernel draws today's mark and the text into the few that change. The Worker checks a file when it is uploaded and trusts it after that.

- `packages/core/kernel` holds the source.
- `packages/core/src/kernel/kernel.wasm` is the compiled module. It is committed, so a normal build or deploy doesn't need Blood.
- `packages/core/src/kernel` writes the description and calls the module.

`renderFlat` draws the same picture in plain TypeScript. Scripts use it, and the tests compare every pixel of the two.

## Changing it

The kernel is compiled with Clang and LLD from LLVM 22. Another version gives other bytes, so the scripts refuse it.

- macOS: `brew install lld@22`, which brings Clang along.
- Debian and Ubuntu: add [apt.llvm.org](https://apt.llvm.org), then `apt install clang-22 lld-22`.

| Command                                       | What it does                                   |
| --------------------------------------------- | ---------------------------------------------- |
| `bun run --cwd packages/core kernel`          | Compiles the source and replaces `kernel.wasm` |
| `bun run --cwd packages/core kernel --check`  | Runs the checks below and changes nothing      |
| `bun run --cwd packages/core kernel --fix`    | Formats the source                             |
| `bun run --cwd packages/core kernel --update` | Moves to the newest Blood                      |

The first run downloads Blood, checks its checksum and keeps it in `~/.cache/daymark`. The same source gives the same bytes on macOS and Linux.

## Checks

| Check  | Coverage                                                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| format | Indentation, spaces and blank lines. Blood has no formatter yet, so this one is ours. It doesn't wrap lines or space operators.      |
| rules  | At most 250 lines in a file, 100 characters in a line and 8 files in a folder. Names follow Blood's casing. Every parameter is read. |
| lint   | `blood lint --dead` finds type errors, unused code and locals, and style problems. Its advice fails the check too.                   |
| test   | `blood test` runs `packages/core/kernel/tests`.                                                                                      |
| build  | The committed `kernel.wasm` is what the source compiles to.                                                                          |

A struct field that is never read isn't reported.

## Updating Blood

Blood is young and breaks compatibility between versions. `packages/core/scripts/blood.json` pins the version and the checksum of each archive.

`--update` finds the newest release and tries it on a copy of the kernel. It applies the rewrites that Blood ships, compiles the copy and runs the checks. If all of that works, it replaces the pin, `kernel.wasm` and any rewritten source. If not, it prints what Blood said, changes nothing and fails. Run `bun run check` afterwards, because its tests compare the kernel's pixels with `renderFlat`.

The LLVM version is set in `packages/core/scripts/blood.ts` and stays the same.

## Editors

Blood has highlighting for VS Code, Zed, Neovim and Sublime Text, but it has to be installed from [its repository](https://github.com/anomalyco/blood/tree/dev/editors), so there is nothing to set up here.

## Startup

`apps/web/src/worker/warm-up.ts` draws a few samples when a Worker starts. Code runs slowest the first time, and most requests reach a new Worker.
