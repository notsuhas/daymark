package de.theclau.daymark.update

import android.os.Handler
import android.os.Looper
import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.Server
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.notes.DayResult
import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.settings.Settings
import de.theclau.daymark.settings.SettingsStore
import java.io.File
import java.io.IOException
import java.time.Duration
import java.time.LocalDate
import java.util.concurrent.Executors

/** The app's one entry point for work. Call it on the main thread. Results come back there. */
class Updates(
    private val store: Store,
    private val settings: SettingsStore,
    private val planner: Planner,
    private val updater: Updater,
    private val showWidget: () -> Unit,
) {
    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())
    private var running = 0

    val isUpdating: Boolean
        get() = running > 0

    /** What went wrong with the last thing someone asked for. */
    var askedProblem: Problem? = null
        private set

    var onChange: (() -> Unit)? = null

    val pictureFile: File
        get() = store.pictureFile

    fun current(): Subscription? = store.read()

    fun now(): Moment = planner.now()

    fun settings(): Settings = settings.read()

    fun fits(picture: Download.Done): Boolean = updater.fits(picture)

    fun preview(
        link: WallpaperLink,
        done: (Download) -> Unit,
    ) {
        run({ updater.download(link, ASKED_LIMIT) }, Download::Failed, done)
    }

    /** Takes over the picture's file, so nobody else may use or delete it from here on. */
    fun turnOn(
        link: WallpaperLink,
        picture: Download.Done,
        done: (Problem?) -> Unit,
    ) {
        askedProblem = null
        run({ updater.turnOn(link, picture) }, { it }) {
            done(it)
            changed()
        }
    }

    fun turnOff() {
        askedProblem = null
        store.clear()
        planner.plan()
        changed()
    }

    /**
     * Notes a day, or clears it when it already says the same. The job sends it, also when the app
     * is closed or offline.
     */
    fun toggle(
        day: LocalDate,
        result: DayResult,
    ) {
        val current = store.read()?.takeIf { it.link.key != null } ?: return

        store.change(current.id) { it.copy(notes = it.notes.toggled(day, result)) }
        planner.plan()
        changed()
    }

    /** Sends notes while someone is looking, without waiting for the job. */
    fun sendNotes() {
        ask { updater.update(isAsked = false, ASKED_LIMIT) }
    }

    /** Notes may have been made elsewhere, and some phones read distance only while it's open. */
    fun refreshNotes() {
        if (store.read()?.link?.key == null) return

        run({ updater.update(isAsked = false, ASKED_LIMIT) }, { it }) { changed() }
    }

    fun updateNow() {
        ask { updater.update(isAsked = true, ASKED_LIMIT) }
    }

    /** For the job, which has a network and enough time. */
    fun updateIfDue(done: () -> Unit) {
        track({ updater.update(isAsked = false, JOB_LIMIT) }) { done() }
    }

    fun wake() {
        planner.wake()
        changed()
    }

    fun change(next: Settings) {
        val before = settings.read()

        settings.write(next)

        if (next.target != before.target) ask(updater::showAgain)

        planner.plan()
    }

    /** Saves a server only after it has drawn a wallpaper. Null means it did. */
    fun changeServer(
        server: Server,
        done: (Problem?) -> Unit,
    ) {
        val sample = server.sample() ?: return done(Problem.LINK_REFUSED)

        run({ updater.download(sample, ASKED_LIMIT) }, Download::Failed) { result ->
            when (result) {
                is Download.Failed -> {
                    done(result.problem)
                }

                is Download.Done -> {
                    result.file.delete()
                    settings.write(settings.read().copy(server = server))
                    done(null)
                }
            }
        }
    }

    fun resetServer() {
        settings.write(settings.read().copy(server = settings.defaultServer))
    }

    fun forgetAskedProblem() {
        askedProblem = null
    }

    private fun ask(work: () -> Problem?) {
        askedProblem = null
        track(work) { askedProblem = it }
    }

    private fun track(
        work: () -> Problem?,
        done: (Problem?) -> Unit,
    ) {
        running++
        onChange?.invoke()
        run(work, { it }) {
            running--
            done(it)
            changed()
        }
    }

    private fun changed() {
        onChange?.invoke()
        showWidget()
    }

    private fun <T> run(
        work: () -> T,
        failed: (Problem) -> T,
        done: (T) -> Unit,
    ) {
        worker.execute {
            // A surprise from Android ends as a shown problem. It isn't logged, because its text
            // can contain the link.
            val result =
                try {
                    work()
                } catch (_: IOException) {
                    failed(Problem.STORAGE)
                } catch (_: RuntimeException) {
                    failed(Problem.NOT_SET)
                }

            main.post { done(result) }
        }
    }

    private companion object {
        val ASKED_LIMIT: Duration = Duration.ofMinutes(2)
        val JOB_LIMIT: Duration = Duration.ofMinutes(5)
    }
}
