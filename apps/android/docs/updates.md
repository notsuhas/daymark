# How updates work

## When

An update is due one minute after the day of the current picture has ended. That day is in the link's `tz`, or the phone's zone when there is none. If someone chose a time in Settings, the update waits for the next such time on the phone's clock. A picture for a day that hasn't started yet, which happens after flying west, is replaced at once.

The server's clock, from the `Date` header, decides which day a picture is for. If the phone is ahead of the server and gets yesterday's picture again, it tries again two minutes later.

Every automatic update runs in a **job**. It waits for a network, or for Wi-Fi if that was chosen, and Android restores it after a restart. When an update is already due, it is an expedited job, because newer versions of Android can hold ordinary jobs until the phone charges.

While the phone sleeps, Android holds jobs back. An **alarm** wakes the app close to the due time, and the app starts the job in the few seconds Android allows. The alarm doesn't download anything itself, because the network opens a moment after the alarm. From Android 12 the alarm is inexact, so it needs no permission and can be up to an hour late.

On Android 8 the job still waits while the phone is in deep sleep. It runs in the next maintenance window, or a few seconds after someone wakes the phone.

Both are planned again after a restart, an app update, or a change of the clock or time zone.

## Notes

A saved wallpaper's link has a key after the `#`. With it the app can note wins, losses and distances on the server in the link.

- A note is saved on the phone first. Then the app sends it and downloads the new picture. The same job does both when the app is closed, so a note made offline goes out as soon as there is a network, and also over mobile data when updates are set to Wi-Fi only.
- Every update sends what is waiting before it downloads, so the picture can show it. When sending fails, it's tried again after the same waits as a download.
- Opening the app asks the server for the notes of today and yesterday, because they can also be made elsewhere. The design there also says in which time zone its day changes.
- Distance is the total of today and yesterday in Health Connect, rounded to ten meters. A total that was sent before isn't sent again. Without the permission to read in the background, this only happens while the app is open.
- The widget shows today. After midnight it's drawn again when the phone is next used, without waking it.

## When something fails

The old wallpaper stays. After being offline, the app runs as soon as there is a network. After other failures it waits 2, 10, 30, 60 and then 120 minutes. A deleted or refused link, or a phone that doesn't allow wallpaper changes, is tried once a day.

When the phone is full, the app says so and keeps the old wallpaper.

The advice about background limits only shows when the phone was on for six hours after an update was due and never woke the app. It goes away after an update that runs on time.

## What is accepted

- Links: any `https` address without a username. A saved link is `https://<site>/w/<id>.png#<key>`, and half a key is refused. Redirects are followed at most twice, and only on the same server. Requests with a key never follow one.
- Pictures: up to 32 MB, a whole PNG with correct checksums, and 200 to 4096 pixels on each side.

A picture with the screen's shape is set as it is. Another shape is scaled to fit, and the space around it gets the color of the picture's corner. An identical picture isn't set again unless something else has replaced it.

## Limits

- After a restart, nothing runs until the phone is unlocked once, because the link is in storage that is encrypted until then.
- After **Force stop**, Android runs nothing until the app is opened.
- The link of a photo wallpaper doesn't say its time zone unless the site adds `tz`. See [handoff.md](handoff.md).
- After a sudden power loss, Android can lose its record of when the app was last used, and then runs nothing until the app is opened. A normal restart is fine.
