---
name: blood
description: Write, test or review the Blood code in packages/core/kernel, or update the Blood compiler. Use when a task touches `.blood` files, `kernel.wasm` or a Blood compiler message.
---

# Blood

[Blood](https://github.com/anomalyco/blood) is Anomaly's language, free under the MIT license. Its team maintains a skill for coding agents. Read that first, because Blood changes between versions and older examples often don't compile.

1. Find the pinned version in `packages/core/scripts/blood.json`.
2. Read the skill for that version. The kernel scripts download Blood into `~/.cache/daymark/blood-<version>-<checksum>/`, with the skill at `share/skill/SKILL.md` and more topics in `share/guide/`. If nothing is downloaded yet, read `https://github.com/anomalyco/blood/blob/v<version>/skills/blood/SKILL.md`.
3. Read [docs/kernel.md](../../../docs/kernel.md) for what the kernel does here and the commands that check and build it.

Use the repository's commands instead of a Blood installed on your computer. They use the pinned version.
