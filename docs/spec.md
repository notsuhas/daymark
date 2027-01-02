# Daymark

Daymark turns a life, a year or a goal into a lock screen wallpaper that gains one mark every day or week. A phone automation downloads the same link each morning and sets the result as the wallpaper.

The idea comes from [The Life Calendar](https://thelifecalendar.com), and that one from Tim Urban's [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html). The footer, the questions and the README credit both, so keep that when you change them. Daymark isn't a fork: its code and copy are its own. Never paste text, artwork or code from that site.

## Who owns a wallpaper

There are two ways to have one, and both are free.

- **Without login.** The query string of the link describes the whole design, so nothing is stored and any number of people and goals can use one deployment. A new design means a new link. A photo wallpaper is the exception: its pixels are baked in the browser, stored in Cloudflare R2 and reached through an unguessable link.
- **With login.** A passkey opens one saved wallpaper. Its link never changes, while its designs and notes do. There is no name, email or password.

Wins, losses, distances and taking turns need the login, because they need a place to be kept.

## Calendars

| Kind   | One mark is | Needs                       | Finished state                                          |
| ------ | ----------- | --------------------------- | ------------------------------------------------------- |
| `life` | a week      | birth date, 60 to 100 years | full grid                                               |
| `year` | a day       | nothing                     | starts again with the next year, quarter, month or week |
| `goal` | a day       | title, start date, deadline | full grid, congratulations the next day, then the year  |

## What the dots can say

- `track=wins` colors the days of a year or a goal by their note: `win` or `loss`. A year leaves a day without a note quiet. A goal is a promise for every day, so from its first note on, a day without one counts as missed.
- `track=distance` ranks the days against each other in four steps of brightness, so one very long day doesn't dim the rest. The caption adds them up in `unit` (`km`, `mi`).
- `chapters` colors a life: `School~2002-06-01~4c8dff;College~2014-08-01~b07cff`, with up to 7 of them.
- `dates` marks days that come back every year, such as birthdays, in the same format as `chapters`. A year and a goal show them in their color. From two weeks before, the caption names the next one.
- `span` makes a year calendar show one `quarter`, `month` or `week` instead. Weeks start on Monday.
- `quote=own` shows your own words from `note` (up to 120 characters) where the quote of the day would be.
- `sky=1` fills the space above and below the calendar with a faint picture made of dots. It is different every night and the same on every phone of its size. One in six nights shows the moon in its real phase. Nothing there has to be read, because the clock and the buttons cover parts of it. Photo wallpapers don't have it.

## Links

- `GET /wallpaper.png?cal=life&born=1996-03-14&w=1320&h=2868&tz=Asia/Kolkata` draws today's wallpaper. Optional: `years`, `group` (`whole`, `months`, `quarters`), `title`, `from`, `to`, `ground`, `lived`, `today`, `ahead`, `ink` (hex without `#`, with optional opacity digits), `label` (`0` hides the text), `quote` (`1` adds the quote of the day), `clock` (`small`, `regular`, `tall`), `stretch` (0 to 100, how far a tall clock is pulled down) and `widgets` (`none`, `top`, `bottom`) for the space an iPhone lock screen leaves free, `dx`, `dy` and `size` (percentages that move and scale the grid), and `lang` (`en`) for the language of the text.
- `GET /w/<id>.png` draws a saved wallpaper for today. With several designs, they take turns every midnight.
- `POST /api/photos` stores a baked photo wallpaper and returns its link.
- `GET /p/<id>.png` draws it for today. `DELETE /p/<id>.png` removes it.

## Saved wallpapers

The link for the phone is `https://<site>/w/<id>.png#<key>`. The key is 32 hex characters. Browsers and phones never send what follows the `#`, so the key must go in the header `Authorization: Bearer <key>` and never in an address. The id is a hash of the key, so nobody can work out the key from the picture's address.

| Request                   | What it does                                                                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/login`          | Returns a `challenge` for a passkey. It works for five minutes.                                                                                                                                 |
| `POST /api/login`         | Takes the passkey's answer and returns the `key`.                                                                                                                                               |
| `POST /api/wallpapers`    | Takes `designs` (1 to 7 query strings) and a new `passkey`. Returns the `key` and the `path`.                                                                                                   |
| `GET /api/wallpaper`      | Needs the key. Returns `path`, `designs` and `days`.                                                                                                                                            |
| `PUT /api/wallpaper`      | Needs the key. Replaces `designs` and keeps the notes.                                                                                                                                          |
| `PUT /api/wallpaper/days` | Needs the key. Notes one day: `{"day":"2027-01-02","result":"win","distance":6.2}`. Distances are kilometers. `null` clears a value, and one that isn't named stays. Without `day` it is today. |
| `DELETE /api/wallpaper`   | Needs the key. Deletes the wallpaper, its notes and its login.                                                                                                                                  |

## Setting one up

- On a phone, the setup page recognizes the phone by its screen size and skips that question. "Change phone" at the end asks it. The model can't be told from a browser, so models that share a size are treated as one.
- `/life`, `/year` and `/goal` design a calendar. `/mine` opens the saved wallpaper: its days, its designs and its link.
- A QR code moves a design from a computer to a phone. The one on `/mine` holds the key, so it logs the phone in.
- The browser keeps the key after a login, and the addresses of photo wallpapers made there, so they can be deleted later.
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

- Workers Free allows 10 ms of CPU per request and 100,000 requests a day. Drawing must stay well under that. The heaviest two don't yet. A photo wallpaper with a quote takes about 10 to 19 ms and sometimes 27, against 5 to 11 ms for a photo without a quote and 1 to 6 ms for a plain wallpaper. The nightly picture adds 2 to 5 ms, and with a quote in a month view that comes to 9 to 16 ms. Cloudflare answered 500 out of 500 of those photo wallpapers at 45 a second, but it may refuse some under steady use.
- "Today" is the day in the link's time zone. A link without one uses the location of the phone's connection.
