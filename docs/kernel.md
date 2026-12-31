# The drawing kernel

The Worker draws flat wallpapers with a small WebAssembly module written in [Blood](https://github.com/anomalyco/blood). TypeScript decides what goes where and describes it as a list of numbers. The kernel turns that list into a finished PNG in one call.

- `packages/core/kernel` holds the source.
- `packages/core/src/kernel/kernel.wasm` is the compiled module. It is committed, so a normal build or deploy doesn't need Blood.
- `packages/core/src/kernel` writes the description and calls the module.

`renderFlat` draws the same picture in plain TypeScript. Scripts use it, and the tests compare every pixel of the two.

## Changing it

Install LLD 22 (`brew install lld@22`), then run:

```sh
BLOOD_WASM_LD=/opt/homebrew/opt/lld@22/bin/wasm-ld bun run --cwd packages/core kernel
```

The script downloads Blood 0.0.28, checks its checksum and replaces `kernel.wasm`. The same source gives the same bytes. Add `--check` to compare without replacing.

Blood is young and breaks compatibility between versions. Moving to a new one means changing the version and checksums in `packages/core/scripts/build-kernel.ts`.

## Startup

`apps/web/src/worker/warm-up.ts` draws a few samples when a Worker starts. Code runs slowest the first time, and most requests reach a new Worker.
