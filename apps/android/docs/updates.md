# How updates work

## When

An update is due one minute after midnight, after the day of the picture that is showing. The day is in the link's `tz`, or the phone's zone when there is none. The site's clock, from the `Date` header, decides which day a picture is for. If the phone is ahead of the site and gets yesterday's picture again, it tries again two minutes later.

The app keeps two wake-ups for the next update:

- **An alarm** runs close to midnight while the phone sleeps. From Android 12 it is inexact, so no permission is needed, and Android can deliver it up to an hour late.
- **A job** waits for a network and is restored after a restart. When an update is already due, it is an expedited job, because newer versions of Android can hold ordinary jobs until the phone charges.

Whichever runs first does the update. The other finds nothing to do.

Both are planned again after a restart, an app update, or a change of the clock or time zone.

## When something fails

The old wallpaper stays. After being offline, the app runs as soon as there is a network. After other failures it waits 2, 10, 30, 60 and then 120 minutes. A deleted or refused link, or a phone that doesn't allow wallpaper changes, is tried once a day.

The advice about background limits only shows when the phone was on for six hours after an update was due and never let the app start. It goes away after an update that runs on time.

## What is accepted

- Links: `https://daymark.theclau.de/wallpaper.png?…` and `https://daymark.theclau.de/p/<id>.png`. Redirects are followed at most twice, and only to a link that is accepted itself.
- Pictures: up to 32 MB, a whole PNG with correct checksums, and 200 to 4096 pixels on each side.

A picture with the screen's shape is set as it is. Another shape is scaled to fit, and the space around it gets the color of the picture's corner. An identical picture isn't set again unless something else has replaced it.

## Limits

- After a restart, nothing runs until the phone is unlocked once, because the link is in storage that is encrypted until then.
- After **Force stop**, Android runs nothing until the app is opened.
- The link of a photo wallpaper doesn't say its time zone unless the site adds `tz`. See [handoff.md](handoff.md).
