# Working on Daymark for Android

The app downloads a wallpaper from a link once a day and sets it. For a saved wallpaper it also keeps notes: wins, losses and distance. Say no to anything else. Read [docs/updates.md](docs/updates.md) before changing when or how it updates.

## Commands

- `./check` runs formatting, file sizes, Android lint and unit tests. It has to pass before a commit.
- `./e2e emulator-5554` runs the whole journey. It changes the wallpaper and the network, so it only accepts emulators.
- `./gradlew ktlintFormat` fixes formatting.
- `./update` moves every pinned version to the newest stable release and runs the check.

## Where things go

Code is in `app/src/main/java/de/theclau/daymark`, by domain:

- `link` decides which links are accepted.
- `download` fetches and checks a picture.
- `schedule` decides when to run and wakes the app.
- `settings` saves what people chose.
- `wallpaper` fits a picture to the screen and sets it.
- `notes` sends wins, losses and distance to the server of a saved wallpaper.
- `update` runs one update and saves the result.
- `widget` is the home screen widget.
- `ui` holds the screens. `ui/phone` draws the phone that shows a wallpaper, and `ui/day` has the controls for notes and distance.

All text is in `res/values/strings.xml`, ready for translation. Use `<plurals>` for counts and format arguments instead of joined text. Lint fails on text written anywhere else. The look is the site's: colors from `tokens.css`, its font, one filled button on a screen and lines instead of boxes. `bun run --cwd apps/web android-font` copies the font from the site's package. The app's name, ID and default server are in `gradle.properties` and nowhere else.

## Rules that are easy to break

- No libraries, analytics or new permissions without asking the owner.
- Links hold birth dates. Never log a link, and never log an exception from the network code because it can contain one.
- The key of a saved link goes in the `Authorization` header and nowhere else: not in an address, a log, a message or the clipboard. `WallpaperLink.url` never has it.
- `Subscription` changes on two threads, so change it with `Store.change` and never write back an older copy.
- A picture's file has one owner. `Preview` owns it until **Turn on**, and then the updater does.
- Any app can open `PreviewActivity`. It must never change anything before a tap.
- `UpdateClock` never reads the clock. Pass the time in and test it.
- Automatic downloads run in the job. In deep sleep, the alarm gets no network of its own.
- The server's clock decides which day a picture is for, not the phone's.
- Keep the old wallpaper whenever something fails.
- At most 8 files in a folder and 250 lines in a file.
- Commits follow Conventional Commits.

## Tests

Only test what would hurt if it broke: the schedule, failed downloads, which links are accepted, notes that could get lost, keys that could leak, and the journey.

`FakeSite` is a saved wallpaper's server inside the device tests, so they need no network for it. `JourneyTest` uses the real site.

## Testing on a device

Changing the phone's clock doesn't change the picture, because the server draws its own today. To see a real change of day, use a link whose `tz` is about to reach midnight.
