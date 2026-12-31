# Making a release

Releases are built and signed on one computer. The key is never in the repo or on a build server.

## The key

Gradle reads `~/.config/daymark/android/signing.properties`:

```properties
storeFile=release.jks
storePassword=...
keyAlias=daymark
keyPassword=...
```

`storeFile` is relative to that folder. Without this file, release builds are unsigned and can't be installed.

To make a key for your own copy:

```sh
mkdir -p ~/.config/daymark/android && chmod 700 ~/.config/daymark ~/.config/daymark/android
cd ~/.config/daymark/android
keytool -genkeypair -keystore release.jks -alias daymark -keyalg RSA -keysize 4096 -validity 36500
```

Then write `signing.properties` and run `chmod 600` on both files.

Keep a backup of the folder somewhere safe. Android only accepts updates signed with the same key. If it's lost, everyone has to uninstall the app and set it up again.

## Build

1. Raise `versionCode` and `versionName` in `app/build.gradle.kts`.
2. Run `./check` and `./e2e emulator-5554`.
3. Run `./gradlew assembleRelease`. The APK is `app/build/outputs/apk/release/app-release.apk`.
4. Print what to publish next to it:

```sh
shasum -a 256 app/build/outputs/apk/release/app-release.apk
apksigner verify --print-certs app/build/outputs/apk/release/app-release.apk
```

The certificate's SHA-256 is `b045b1a80def95e657363b90c986fb6a335b8e19cb799f5a60e207b6a4b96b58`.
