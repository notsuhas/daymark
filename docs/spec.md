# Daymark

Daymark turns a life, a year or a goal into a lock screen wallpaper that gains one mark every day or week. A phone automation downloads the same link each morning and sets the result as the wallpaper.

It covers the same job as thelifecalendar.com. The name, look, code and copy are Daymark's own. Never paste text, artwork or code from that site.

## Who owns a wallpaper

There are no accounts. A design is fully described by the query string of its link, so any number of people and goals can use one deployment. A photo wallpaper is the exception. Its pixels are baked in the browser, stored in Cloudflare R2 and reached through an unguessable link.

## Calendars

| Kind   | One mark is | Needs                       | Finished state                                         |
| ------ | ----------- | --------------------------- | ------------------------------------------------------ |
| `life` | a week      | birth date, 60 to 100 years | full grid                                              |
| `year` | a day       | nothing                     | starts again on January 1                              |
| `goal` | a day       | title, start date, deadline | full grid, congratulations the next day, then the year |

## Links

- `GET /wallpaper.png?cal=life&born=1996-03-14&w=1320&h=2868&tz=Asia/Kolkata` draws today's wallpaper. Optional: `years`, `group` (`whole`, `months`, `quarters`), `title`, `from`, `to`, `mark` (`stroke`, `square`, `diamond`, `dot`), `now` (`filled`, `outline`), `ground`, `lived`, `today`, `ahead`, `ink` (hex without `#`, with optional opacity digits), `label` (`0` hides the text), `line` (`1` adds a daily line), `clock` (`small`, `regular`, `tall`), `stretch` (0 to 100, how far a tall clock is pulled down) and `widgets` (`none`, `top`, `bottom`) for the space an iPhone lock screen leaves free, `dx`, `dy` and `size` (percentages that move and scale the grid), and `lang` (`en`) for the language of the text.
- `POST /api/photos` stores a baked photo wallpaper and returns its link.
- `GET /p/<id>.png` draws it for today. `DELETE /p/<id>.png` removes it.

## Layout of the repo

- `packages/core` holds dates, layout, drawing and PNG assembly. It runs unchanged in the Worker and the browser, so the preview matches the phone.
- `apps/web/src/worker` is the Worker. `apps/web/src` is the site.
- `apps/web/src/content` holds the site's text, and `packages/core/src/words` holds the wallpaper's. See [languages](languages.md).

## Constraints

- Workers Free allows 10 ms of CPU per request and 100,000 requests a day. Drawing must stay well under that.
- "Today" is the day in the link's time zone. A link without one uses the location of the phone's connection.
