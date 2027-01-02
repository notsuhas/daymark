# Daymark for Android

A small app with one job. Once a day it downloads your [Daymark](https://daymark.theclau.de) wallpaper and puts it on your lock screen.

It has no ads, account, analytics or crash reports. It needs Android 8 or newer.

## How to use it

Download the APK from the [releases](https://github.com/notsuhas/daymark/releases) and open it on your phone. Android asks you to allow installs from your browser the first time.

1. Make a wallpaper on [daymark.theclau.de](https://daymark.theclau.de).
2. Open its link in the app. You can also paste the link or share it to the app.
3. Check the preview and tap **Turn on**.

The wallpaper changes just after midnight in your link's time zone, or at a time you choose in Settings. While your phone sleeps, Android can delay it by up to an hour. If your phone is off or offline at midnight, it updates when it's back.

With a wallpaper you saved with a login, the app also has **Win** and **Loss** for today and yesterday, and a small home screen widget for today. Tap one again to clear it. A note made offline is sent when you're connected again.

On Android 14 and newer, **Send my distance** in Settings adds how far you moved each day, from Health Connect. It's off until you turn it on.

Settings also has the home screen, Wi-Fi only updates and the server that opens when you make a wallpaper. Links from any https server work, as long as they return a PNG.

After a restart, updates continue once you unlock the phone. If you **Force stop** the app in Android's settings, open it once to start updates again.

## Permissions

| Permission                       | Why                                         |
| -------------------------------- | ------------------------------------------- |
| `INTERNET`                       | Download the wallpaper and send notes       |
| `ACCESS_NETWORK_STATE`           | Wait for a connection instead of failing    |
| `SET_WALLPAPER`                  | Set the wallpaper                           |
| `RECEIVE_BOOT_COMPLETED`         | Keep updating after a restart               |
| `READ_DISTANCE`                  | Read your daily distance, if you turn it on |
| `READ_HEALTH_DATA_IN_BACKGROUND` | Read it at night, before the update         |

Android grants the first four without asking. It asks for the last two when you turn on distance, and you can allow only the first of them. The app can't see your photos, files, location or contacts.

## Your data

Your link describes your wallpaper, so it can hold your birth date. The app keeps it in private storage on your phone. It isn't logged, isn't included in backups and is only sent to the server in it. **Turn off** deletes it.

The link of a saved wallpaper also holds its private key. The app sends the key only to the server in the link, in a header. **Copy link** leaves it out. Notes and distances go to that server too, and nowhere else.

The app only connects to the server in your link. Saving another server in Settings also asks that server for a sample wallpaper. If a Daymark link has no time zone, the app adds your phone's time zone to the request so the day is right.

## Check the APK

Compare the file's checksum with the one published next to the download:

```sh
shasum -a 256 daymark.apk
```

Then check who signed it. `apksigner` comes with the Android SDK build tools.

```sh
apksigner verify --print-certs daymark.apk
aapt2 dump permissions daymark.apk
```

The certificate's SHA-256 has to match the one in [release.md](docs/release.md). Android also refuses an update signed with a different key.

## Build it

You need JDK 17 and the Android SDK with platform 37. Set `ANDROID_HOME` to the SDK.

```sh
./check                                       # formatting, lint and tests
./update                                      # newest stable versions, then the check
./gradlew assembleDebug                       # a build for development
./e2e emulator-5554                           # the whole journey on an emulator
```

The APK is in `app/build/outputs/apk`. Gradle checks its own download against the checksum in `gradle/wrapper/gradle-wrapper.properties`, and every version is pinned in `gradle/libs.versions.toml`. The app has no libraries apart from Kotlin's standard one.

To build your own copy, change the name, application ID and server at the end of `gradle.properties`. A release build is unsigned until you add [your own key](docs/release.md).

## More

- [How updates work](docs/updates.md)
- [Opening the app from the site](docs/handoff.md)
- [Making a release](docs/release.md)

## License

AGPL-3.0-only, like the rest of [Daymark](https://github.com/notsuhas/daymark). The font is Instrument Sans, under the [SIL Open Font License](app/src/main/assets/instrument-sans-license.txt).
