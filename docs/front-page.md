# The front page

The front page is finished HTML with its styles inside, so it shows as soon as the file arrives. `apps/web/scripts/front-page.ts` is the Vite plugin that makes it, for `bun run dev` and `bun run build` alike. It turns the React components in `apps/web/src/home` into HTML. None of that React code reaches the browser.

- `apps/web/src/main.ts` is the only script the page loads by itself. It sets the clocks, draws today's wallpapers and waits for a sign that the panel is wanted.
- `apps/web/src/home/live.ts` draws with the code in `packages/core`. The plugin gives it a copy of the font that only holds the letters in those wallpapers, and leaves out the font of the quotes and the checks for links.
- `apps/web/src/panel.tsx` is the setup panel. It loads when a calendar's button comes into view, when someone points at, focuses or taps "Make your wallpaper", or opens `/life`, `/year`, `/goal` or `/mine`. The build writes the same page for each of these addresses, and for addresses that don't exist (`404.html`).
- The rows that fold open are `<details>` elements, so they need no script.

Nothing in `apps/web/src/home` can use state, effects or the current date. Text that depends on the visitor belongs in `live.ts`.

WebAssembly can't run in the browser here, because the policy in `apps/web/public/_headers` doesn't allow it.
