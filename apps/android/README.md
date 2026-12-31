# Daymark for Android

A small app with one job. Once a day it downloads your wallpaper from [daymark.theclau.de](https://daymark.theclau.de) and puts it on your lock screen.

It has no ads, account, analytics or crash reports. It needs Android 8 or newer.

## How to use it

Download the APK from the [releases](https://github.com/notsuhas/daymark/releases) and open it on your phone. Android asks you to allow installs from your browser the first time.

1. Make a wallpaper on [daymark.theclau.de](https://daymark.theclau.de).
2. Open its link in the app. You can also paste the link or share it to the app.
3. Check the preview and tap **Turn on**.

The wallpaper changes just after midnight in your link's time zone. While your phone sleeps, Android can delay it by up to an hour. If your phone is off or offline at midnight, it updates when it's back.

After a restart, updates continue once you unlock the phone. If you **Force stop** the app in Android's settings, open it once to start updates again.

## Permissions

| Permission               | Why                                      |
| ------------------------ | ---------------------------------------- |
| `INTERNET`               | Download the wallpaper                   |
| `ACCESS_NETWORK_STATE`   | Wait for a connection instead of failing |
| `SET_WALLPAPER`          | Set the wallpaper                        |
| `RECEIVE_BOOT_COMPLETED` | Keep updating after a restart            |

Android grants these without asking. The app can't see your photos, files, location or contacts.

## Your data

Your link describes your wallpaper, so it can hold your birth date. The app keeps it in private storage on your phone. It isn't logged, isn't included in backups and is only sent to daymark.theclau.de. **Turn off** deletes it.

The app only connects to daymark.theclau.de. If your link has no time zone, it adds your phone's time zone to the request so the day is right.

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

The certificate's SHA-256 has to match the one published with the release. Android also refuses an update signed with a different key.

## Build it

You need JDK 17 and the Android SDK with platform 37. Set `ANDROID_HOME` to the SDK.

```sh
./check                                       # formatting, lint and tests
./update                                      # newest stable versions, then the check
./gradlew assembleDebug                       # a build for development
./gradlew assembleRelease -PdebugSigned       # the small build, signed for testing only
```

The APK is in `app/build/outputs/apk`. Gradle checks its own download against the checksum in `gradle/wrapper/gradle-wrapper.properties`, and every version is pinned in `gradle/libs.versions.toml`. The app has no libraries apart from Kotlin's standard one.

## More

- [How updates work](docs/updates.md)
- [Opening the app from the site](docs/handoff.md)
- [Making a release](docs/release.md)

## License

AGPL-3.0-only, like the rest of [Daymark](https://github.com/notsuhas/daymark).
