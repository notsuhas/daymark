# Daymark

Lock screen wallpapers that mark every week of a life, every day of a year or every day until a goal. Your phone downloads the same link each day and gets that day's picture.

Make one at [daymark.theclau.de](https://daymark.theclau.de). It's free, with no account, ads or tracking.

![The Daymark site next to a phone with a year calendar on its lock screen](apps/web/public/og.png)

## How it works

- A design is stored in its link, so there is no database of users. Links hold birth dates, so requests are never logged.
- A Cloudflare Worker draws the picture for the current day in the link's time zone. It takes a few milliseconds, which fits Cloudflare's free plan.
- Photo wallpapers are prepared in the browser. Only the finished picture is stored, and its owner can delete it.

## Working on it

You need [Bun](https://bun.sh) and Node 24 or newer.

```sh
bun install
bun run dev
```

| Folder          | What it holds                                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core` | Dates, layout, drawing and PNG assembly                                                                                                 |
| `apps/web`      | The site and the Cloudflare Worker                                                                                                      |
| `apps/android`  | The Android app that sets the wallpaper each day                                                                                        |
| `docs`          | The [spec](docs/spec.md), [quality checks](docs/quality.md), [drawing kernel](docs/kernel.md) and [iPhone shortcuts](docs/shortcuts.md) |

`bun run check` runs every check, and `bun run test:e2e` runs the browser tests in a browser of their own, which it downloads the first time. `bun run update` moves every dependency, tool and compiler to its newest version and runs the checks.

## Hosting your own

1. Change the values in [`apps/web/site.config.ts`](apps/web/site.config.ts) to your own. The address can be a domain on your Cloudflare account or a free `workers.dev` one.
2. Sign in with `bunx cf auth login`.
3. Run `bun run deploy`. The first deploy creates the photo storage.

The site's text is in [`apps/web/src/content/en`](apps/web/src/content/en) and its colors are in [`tokens.css`](apps/web/src/styles/tokens.css). Cloudflare's free plan is enough.

## Problems and ideas

[Open an issue](https://github.com/notsuhas/daymark/issues/new/choose). Leave out your wallpaper link, because it can contain your birthday.

## Credits

The idea comes from [The Life Calendar](https://thelifecalendar.com), which puts your life in weeks on your lock screen and keeps it up to date. It builds on [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html), a 2014 post by Tim Urban on Wait But Why. Daymark started from their idea to add more ways to make it personal. It is a separate project, with its own code, and isn't connected to either of them.

## License

[AGPL-3.0](LICENSE). You can use, change and share Daymark. If you run a changed version for other people, you have to offer them its source code under the same license.

The daily quotes come from [stoic-quotes](https://github.com/storopoli/stoic-quotes), which is in the public domain (CC0).

The wallpaper text uses [Inter](https://github.com/rsms/inter) and [Noto Serif](https://github.com/notofonts/latin-greek-cyrillic), and the site uses [Instrument Sans](https://github.com/Instrument/instrument-sans), all under the SIL Open Font License.
