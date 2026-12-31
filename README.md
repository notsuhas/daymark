# Daymark

Lock screen wallpapers that mark every week of a life, every day of a year or every day until a goal. Your phone downloads the same link each morning and gets that day's picture.

Live at [daymark.theclau.de](https://daymark.theclau.de).

```sh
bun install
bun run dev
```

| Folder          | What it holds                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `packages/core` | Dates, layout, drawing and PNG assembly                                                             |
| `apps/web`      | The site and the Cloudflare Worker                                                                  |
| `docs`          | [Spec](docs/spec.md) and [quality checks](docs/quality.md) and the [drawing kernel](docs/kernel.md) |

`bun run check` runs every check. `bun run deploy` builds and deploys to Cloudflare.
