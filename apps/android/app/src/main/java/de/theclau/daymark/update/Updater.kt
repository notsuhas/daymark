package de.theclau.daymark.update

import de.theclau.daymark.download.Connection
import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Downloader
import de.theclau.daymark.download.PngCheck
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.wallpaper.Screens
import de.theclau.daymark.wallpaper.Target
import java.io.File
import java.time.Duration
import java.time.ZoneId
import java.util.UUID

/** Does the work of an update. Everything here blocks, so call it from the worker thread. */
class Updater(
    private val store: Store,
    private val planner: Planner,
    private val screens: Screens,
    private val downloader: Downloader,
    private val connection: Connection,
    private val scratch: File,
) {
    fun download(
        link: WallpaperLink,
        limit: Duration,
    ): Download {
        val file = File.createTempFile("wallpaper", ".png", scratch)
        val result = downloader.download(link, ZoneId.systemDefault(), file, limit)

        if (result is Download.Done) return result

        file.delete()

        if (result == Download.Failed(Problem.UNREACHABLE) && !connection.isOnline()) {
            return Download.Failed(Problem.OFFLINE)
        }

        return result
    }

    fun fits(picture: Download.Done): Boolean = screens.fits(picture.size)

    /** Null means it worked. */
    fun turnOn(
        link: WallpaperLink,
        picture: Download.Done,
    ): Problem? {
        val target = planner.settings().target
        val problem = screens.show(picture.file, picture.size, target)

        if (problem != null) return problem

        val moment = planner.now()

        store.write(
            Subscription(
                id = UUID.randomUUID().toString(),
                link = link,
                picture = shown(picture, link, target, moment),
                updatedAt = moment.at,
                attemptAt = moment.at,
                wokeAt = moment.at,
            ),
        )
        keep(picture.file)
        planner.plan()

        return null
    }

    /** Null means it worked or there was nothing to do. */
    fun update(
        isAsked: Boolean,
        limit: Duration,
    ): Problem? {
        val moment = planner.now()
        val before = store.read()

        if (before == null || (!isAsked && !before.isDue(moment))) {
            planner.plan()

            return null
        }

        val result = download(before.link, limit)
        // Opening the app or turning updates off can change this during the download.
        val current = store.read()?.takeIf { it.id == before.id }
        val problem =
            when {
                current == null -> null
                result is Download.Failed -> result.problem
                else -> show(current, result as Download.Done, moment)
            }

        if (result is Download.Done) result.file.delete()

        // Today's picture is still up, so a failed extra update changes nothing.
        if (current != null && problem != null && current.isDue(moment)) {
            store.replace(current.failed(problem, moment))
        }

        planner.plan()

        return problem
    }

    /** Puts today's picture on the screens that were just chosen. Null means it worked. */
    fun showAgain(): Problem? {
        val current = store.read() ?: return null
        val target = planner.settings().target
        val size =
            store.pictureFile
                .inputStream()
                .buffered()
                .use(PngCheck::read) ?: return Problem.NOT_SET
        val problem = screens.show(store.pictureFile, size, target)

        if (problem != null) return problem

        store.replace(
            current.copy(picture = current.picture.copy(mark = screens.mark(target))),
        )

        return null
    }

    private fun show(
        current: Subscription,
        picture: Download.Done,
        moment: Moment,
    ): Problem? {
        val target = planner.settings().target
        val isShowing =
            picture.hash == current.picture.hash &&
                screens.mark(target) == current.picture.mark
        val problem = if (isShowing) null else screens.show(picture.file, picture.size, target)

        if (problem != null) return problem

        keep(picture.file)
        store.replace(current.updated(shown(picture, current.link, target, moment), moment))

        return null
    }

    private fun shown(
        picture: Download.Done,
        link: WallpaperLink,
        target: Target,
        moment: Moment,
    ): ShownPicture =
        ShownPicture(
            day = picture.madeAt.atZone(link.zone ?: moment.phoneZone).toLocalDate(),
            hash = picture.hash,
            mark = screens.mark(target),
        )

    private fun keep(file: File) {
        file.copyTo(store.pictureFile, overwrite = true)
        file.delete()
    }
}
