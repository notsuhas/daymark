# Working on Daymark for Android

The app downloads a wallpaper from one site once a day and sets it. Say no to anything else. Read [docs/updates.md](docs/updates.md) before changing when or how it updates.

## Commands

- `./check` runs formatting, file sizes, Android lint and unit tests. It has to pass before a commit.
- `./gradlew ktlintFormat` fixes formatting.
- `./update` moves every pinned version to the newest stable release and runs the check.

## Where things go

Code is in `app/src/main/java/de/theclau/daymark`, by domain:

- `link` decides which links are accepted.
- `download` fetches and checks a picture.
- `schedule` decides when to run and wakes the app.
- `wallpaper` fits a picture to the screen and sets it.
- `update` runs one update and saves the result.
- `ui` holds the screens.

All text is in `res/values/strings.xml`, ready for translation. Use `<plurals>` for counts and format arguments instead of joined text. Lint fails on text written anywhere else. Colors match the site's `tokens.css`.

## Rules that are easy to break

- No libraries, analytics or new permissions without asking the owner.
- Links hold birth dates. Never log a link, and never log an exception from the network code because it can contain one.
- Any app can open `PreviewActivity`. It must never change anything before a tap.
- `UpdateClock` never reads the clock. Pass the time in and test it.
- The site's clock decides which day a picture is for, not the phone's.
- Keep the old wallpaper whenever something fails.
- At most 8 files in a folder and 250 lines in a file.
- Commits follow Conventional Commits.

## Testing on a device

Changing the phone's clock doesn't change the picture, because the site draws its own today. To see a real change of day, use a link whose `tz` is about to reach midnight.
