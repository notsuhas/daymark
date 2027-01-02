package de.theclau.daymark.update

import de.theclau.daymark.download.Connection
import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Downloader
import de.theclau.daymark.download.PngCheck
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.notes.NoteSync
import de.theclau.daymark.notes.Notes
import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.wallpaper.Screens
import de.theclau.daymark.wallpaper.Target
import java.io.File
import java.io.IOException
import java.nio.file.Files
import java.nio.file.StandardCopyOption.REPLACE_EXISTING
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
    private val notes: NoteSync,
    private val scratch: File,
) {
    fun download(
        link: WallpaperLink,
        limit: Duration,
    ): Download {
        val file =
            try {
                File.createTempFile("wallpaper", ".png", scratch)
            } catch (_: IOException) {
                return Download.Failed(Problem.STORAGE)
            }
        val result = downloader.download(link, ZoneId.systemDefault(), file, limit)

        if (result is Download.Done) return result

        file.delete()

        return Download.Failed(explained((result as Download.Failed).problem))
    }

    private fun explained(problem: Problem): Problem =
        if (problem == Problem.UNREACHABLE && !connection.isOnline()) Problem.OFFLINE else problem

    fun fits(picture: Download.Done): Boolean = screens.fits(picture.size)

    /** Takes over the picture's file. Null means it worked. */
    fun turnOn(
        link: WallpaperLink,
        picture: Download.Done,
    ): Problem? = storing { start(link, picture) }.also { picture.file.delete() }

    private fun start(
        link: WallpaperLink,
        picture: Download.Done,
    ): Problem? {
        val target = planner.settings().target
        val problem = screens.show(picture.file, picture.size, target)

        if (problem != null) return problem

        keep(picture.file)

        val moment = planner.now()
        val before = store.read()?.takeIf { link.key != null && it.link.key == link.key }
        val zone = before?.zone(moment) ?: link.zone ?: moment.phoneZone
        val isSaved =
            store.write(
                Subscription(
                    id = UUID.randomUUID().toString(),
                    link = link,
                    picture = shown(picture, zone, target),
                    updatedAt = moment.at,
                    attemptAt = moment.at,
                    wokeAt = moment.at,
                    notes = before?.notes ?: Notes(),
                    designZone = before?.designZone,
                ),
            )

        planner.plan()

        return if (isSaved) null else Problem.STORAGE
    }

    /** Null means it worked or there was nothing to do. */
    fun update(
        isAsked: Boolean,
        limit: Duration,
    ): Problem? {
        val moment = planner.now()
        // Notes go first, so the picture can show them.
        val unsent = store.read()?.let { notes.sync(it, moment) }?.let(::explained)
        val before = store.read()
        val isNeeded =
            isAsked || unsent != null ||
                before?.run { isDue(moment) || notes.isPending } == true

        if (before == null || !isNeeded) {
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

        store.change(before.id) { it.tried(problem, unsent, before.notes.changes, moment) }
        planner.plan()

        return problem ?: unsent
    }

    /** Puts today's picture on the screens that were just chosen. Null means it worked. */
    fun showAgain(): Problem? = storing(::showSaved)

    private fun showSaved(): Problem? {
        val current = store.read() ?: return null
        val target = planner.settings().target
        val size =
            store.pictureFile
                .inputStream()
                .buffered()
                .use(PngCheck::read) ?: return Problem.NOT_SET
        val problem = screens.show(store.pictureFile, size, target)

        if (problem != null) return problem

        store.change(current.id) {
            it.copy(picture = it.picture.copy(mark = screens.mark(target)))
        }

        return null
    }

    private fun show(
        current: Subscription,
        picture: Download.Done,
        moment: Moment,
    ): Problem? =
        storing {
            val target = planner.settings().target
            val isShowing =
                picture.hash == current.picture.hash &&
                    screens.mark(target) == current.picture.mark
            val problem = if (isShowing) null else screens.show(picture.file, picture.size, target)

            if (problem == null) {
                keep(picture.file)
                store.change(current.id) {
                    it.updated(shown(picture, it.zone(moment), target), moment)
                }
            }

            problem
        }

    private fun shown(
        picture: Download.Done,
        zone: ZoneId,
        target: Target,
    ): ShownPicture =
        ShownPicture(
            day = picture.madeAt.atZone(zone).toLocalDate(),
            hash = picture.hash,
            mark = screens.mark(target),
        )

    /** Moving needs no extra space, and the old picture stays whole until the new one is there. */
    private fun keep(file: File) {
        Files.move(file.toPath(), store.pictureFile.toPath(), REPLACE_EXISTING)
    }

    private inline fun storing(work: () -> Problem?): Problem? =
        try {
            work()
        } catch (_: IOException) {
            Problem.STORAGE
        }
}
