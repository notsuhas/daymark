package de.theclau.daymark.update

import android.os.Handler
import android.os.Looper
import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.Server
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.settings.Settings
import de.theclau.daymark.settings.SettingsStore
import java.io.File
import java.time.Duration
import java.util.concurrent.Executors

/** The app's one entry point for work. Call it on the main thread. Results come back there. */
class Updates(
    private val store: Store,
    private val settings: SettingsStore,
    private val planner: Planner,
    private val updater: Updater,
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
        run({ updater.download(link, ASKED_LIMIT) }, done)
    }

    fun turnOn(
        link: WallpaperLink,
        picture: Download.Done,
        done: (Problem?) -> Unit,
    ) {
        askedProblem = null
        run({ updater.turnOn(link, picture) }, done)
    }

    fun turnOff() {
        askedProblem = null
        store.clear()
        planner.plan()
        onChange?.invoke()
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
        onChange?.invoke()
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

        run({ updater.download(sample, ASKED_LIMIT) }) { result ->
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
        run(work) {
            running--
            done(it)
            onChange?.invoke()
        }
    }

    private fun <T> run(
        work: () -> T,
        done: (T) -> Unit,
    ) {
        worker.execute {
            val result = work()

            main.post { done(result) }
        }
    }

    private companion object {
        val ASKED_LIMIT: Duration = Duration.ofMinutes(2)
        val JOB_LIMIT: Duration = Duration.ofMinutes(5)
    }
}
