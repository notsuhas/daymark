# Making a release

## Create the key once

```sh
keytool -genkeypair -v -keystore daymark.jks -alias daymark -keyalg RSA -keysize 4096 -validity 10000
```

Keep the file and its password in a password manager, with a second copy somewhere else. Android only accepts updates signed with the same key. If it's lost, everyone has to uninstall the app and set it up again. Never put it in the repo.

Print the fingerprint to publish with each release and to use in `assetlinks.json`:

```sh
keytool -list -v -keystore daymark.jks -alias daymark | grep SHA256
```

## Build on your computer

```sh
export DAYMARK_KEYSTORE=/path/to/daymark.jks
export DAYMARK_KEY_ALIAS=daymark
read -rs DAYMARK_KEYSTORE_PASSWORD && export DAYMARK_KEYSTORE_PASSWORD
export DAYMARK_KEY_PASSWORD="$DAYMARK_KEYSTORE_PASSWORD"
./gradlew --no-configuration-cache assembleRelease
```

`--no-configuration-cache` keeps the password out of Gradle's cache. Without a key the APK is unsigned. `-PdebugSigned` signs it with your debug key, which is for testing only.

Raise `versionCode` and `versionName` in `app/build.gradle.kts` for every release.

## Build on GitHub

`android-release.yml` builds the same APK. It only runs when someone starts it from the Actions page, and it publishes nothing. The APK and its checksum are attached to the run.

1. Create an environment named `release` and add yourself as a required reviewer.
2. Add these secrets to it: `DAYMARK_KEYSTORE_BASE64` (from `base64 -i daymark.jks`), `DAYMARK_KEYSTORE_PASSWORD`, `DAYMARK_KEY_ALIAS` and `DAYMARK_KEY_PASSWORD`.
