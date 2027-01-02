# Daymark

Daymark turns a life, a year or a goal into a lock screen wallpaper that gains one mark every day or week. A phone automation downloads the same link each morning and sets the result as the wallpaper.

The idea comes from [The Life Calendar](https://thelifecalendar.com), and that one from Tim Urban's [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html). The footer, the questions and the README credit both, so keep that when you change them. Daymark isn't a fork: its code and copy are its own. Never paste text, artwork or code from that site.

## Who owns a wallpaper

There are no accounts. A design is fully described by the query string of its link, so any number of people and goals can use one deployment. A photo wallpaper is the exception. Its pixels are baked in the browser, stored in Cloudflare R2 and reached through an unguessable link.

## Calendars

| Kind   | One mark is | Needs                       | Finished state                                         |
| ------ | ----------- | --------------------------- | ------------------------------------------------------ |
| `life` | a week      | birth date, 60 to 100 years | full grid                                              |
| `year` | a day       | nothing                     | starts again on January 1                              |
| `goal` | a day       | title, start date, deadline | full grid, congratulations the next day, then the year |

## Links

- `GET /wallpaper.png?cal=life&born=1996-03-14&w=1320&h=2868&tz=Asia/Kolkata` draws today's wallpaper. Optional: `years`, `group` (`whole`, `months`, `quarters`), `title`, `from`, `to`, `ground`, `lived`, `today`, `ahead`, `ink` (hex without `#`, with optional opacity digits), `label` (`0` hides the text), `quote` (`1` adds the quote of the day), `clock` (`small`, `regular`, `tall`), `stretch` (0 to 100, how far a tall clock is pulled down) and `widgets` (`none`, `top`, `bottom`) for the space an iPhone lock screen leaves free, `dx`, `dy` and `size` (percentages that move and scale the grid), and `lang` (`en`) for the language of the text.
- `POST /api/photos` stores a baked photo wallpaper and returns its link.
- `GET /p/<id>.png` draws it for today. `DELETE /p/<id>.png` removes it.

## Setting one up

- On a phone, the setup page still asks for the phone, but has already chosen it by its screen size. The model can't be told from a browser, so models that share a size are treated as one.
- Pasting a link on the front page opens its design for changes. This happens in the browser. The link of a photo wallpaper can't be edited, because the original photo was never uploaded.

## Daily quotes

The Worker reads quotes from [storopoli/stoic-quotes](https://github.com/storopoli/stoic-quotes), a CC0 collection where each quote is checked against its original text. Cloudflare keeps the list for a day, so new quotes appear without a deploy. If the source is down, the Worker uses the copy from the last dependency update.

- `quotes` in `apps/web/site.config.ts` is the address. Any JSON list with a `text` and an `author` in each entry works.
- Quotes longer than four lines, or with letters the font lacks, are skipped. The rest take turns, with the authors mixed.
- `GET /api/quote?day=2026-12-31` returns the quote for a day. The preview uses it, so it matches the phone.
- The space for a quote is always the same, so the marks don't move from one day to the next. If the clock and widgets leave too little room, there is no quote.

## Layout of the repo

- `packages/core` holds dates, layout, drawing and PNG assembly. It runs unchanged in the Worker and the browser, so the preview matches the phone.
- `apps/web/src/worker` is the Worker. `apps/web/src` is the site.
- `apps/web/film` puts together the setup films for iPhone and Android from real recordings, with a voice and subtitles. The Worker sends them in parts, because Safari on iPhone asks for that and Cloudflare's own file server doesn't do it.
- `apps/web/src/content` holds the site's text, and `packages/core/src/words` holds the wallpaper's. See [languages](languages.md).

## Constraints

- Workers Free allows 10 ms of CPU per request and 100,000 requests a day. Drawing must stay well under that. A photo wallpaper with a quote doesn't yet. It takes about 10 to 19 ms and sometimes 27, against 5 to 11 ms for a photo without a quote and 1 to 6 ms for a plain wallpaper. Cloudflare answered 500 out of 500 of them at 45 a second, but it may refuse some under steady use.
- "Today" is the day in the link's time zone. A link without one uses the location of the phone's connection.
