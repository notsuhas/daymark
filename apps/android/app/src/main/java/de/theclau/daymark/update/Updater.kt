package de.theclau.daymark.update

import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Downloader
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.schedule.Schedule
import de.theclau.daymark.wallpaper.Screens
import de.theclau.daymark.wallpaper.Target
import java.io.File
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.util.UUID

/** Does the work of an update. Everything here blocks, so call it from the worker thread. */
class Updater(
    private val store: Store,
    private val schedule: Schedule,
    private val screens: Screens,
    private val downloader: Downloader,
    private val scratch: File,
    private val isOnline: () -> Boolean,
) {
    fun download(
        link: WallpaperLink,
        limit: Duration,
    ): Download {
        val file = File.createTempFile("wallpaper", ".png", scratch)
        val result = downloader.download(link, ZoneId.systemDefault(), file, limit)

        if (result is Download.Done) return result

        file.delete()

        if (result == Download.Failed(Problem.UNREACHABLE) && !isOnline()) {
            return Download.Failed(Problem.OFFLINE)
        }

        return result
    }

    /** Null means it worked. */
    fun turnOn(
        link: WallpaperLink,
        target: Target,
        picture: Download.Done,
    ): Problem? {
        val problem = screens.show(picture.file, picture.size, target)

        if (problem != null) return problem

        val attempt = Attempt.now()
        val subscription =
            Subscription(
                id = UUID.randomUUID().toString(),
                link = link,
                target = target,
                picture = shown(picture, link, target, attempt),
                updatedAt = attempt.at,
                attemptAt = attempt.at,
            )

        keep(picture.file)
        store.write(subscription)
        plan(subscription, attempt)

        return null
    }

    /** Null means it worked or there was nothing to do. */
    fun update(
        isAsked: Boolean,
        limit: Duration,
    ): Problem? {
        val before = store.read()

        if (before == null) {
            schedule.cancel()

            return null
        }

        val attempt = Attempt.now()
        val isDue = attempt.at >= before.dueAt(attempt.phoneZone)

        if (!isDue && !isAsked) {
            plan(before, attempt)

            return null
        }

        val result = download(before.link, limit)

        // Updates may have been turned off or changed during the download.
        if (store.read()?.id != before.id) {
            if (result is Download.Done) result.file.delete()

            return null
        }

        val problem =
            when (result) {
                is Download.Failed -> result.problem
                is Download.Done -> show(before, result, attempt)
            }

        // Today's picture is still up, so a failed extra update changes nothing.
        if (problem != null && isDue) store.replace(before.failed(problem, attempt))

        store.read()?.let { plan(it, attempt) }

        return problem
    }

    fun plan(
        subscription: Subscription,
        attempt: Attempt,
    ) {
        schedule.set(subscription.nextRun(attempt.at, attempt.phoneZone), Instant.now())
    }

    private fun show(
        before: Subscription,
        picture: Download.Done,
        attempt: Attempt,
    ): Problem? {
        val isShowing =
            picture.hash == before.picture.hash &&
                screens.mark(before.target) == before.picture.mark

        if (!isShowing) {
            val problem = screens.show(picture.file, picture.size, before.target)

            if (problem != null) {
                picture.file.delete()

                return problem
            }
        }

        keep(picture.file)
        store.replace(
            before.updated(shown(picture, before.link, before.target, attempt), attempt),
        )

        return null
    }

    private fun shown(
        picture: Download.Done,
        link: WallpaperLink,
        target: Target,
        attempt: Attempt,
    ): ShownPicture =
        ShownPicture(
            day = picture.madeAt.atZone(link.zone ?: attempt.phoneZone).toLocalDate(),
            hash = picture.hash,
            mark = screens.mark(target),
        )

    private fun keep(file: File) {
        file.copyTo(store.pictureFile, overwrite = true)
        file.delete()
    }
}
