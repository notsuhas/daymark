package de.theclau.daymark.update

import android.os.Handler
import android.os.Looper
import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.wallpaper.Screens
import de.theclau.daymark.wallpaper.Target
import java.io.File
import java.time.Duration
import java.util.concurrent.Executors

/** The app's one entry point for work. Call it on the main thread. Results come back there. */
class Updates(
    private val store: Store,
    private val updater: Updater,
    private val screens: Screens,
    private val turnOffSchedule: () -> Unit,
) {
    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())
    private var running = 0

    val isUpdating: Boolean
        get() = running > 0

    /** What went wrong with the last update someone asked for. */
    var askedProblem: Problem? = null
        private set

    var onChange: (() -> Unit)? = null

    val pictureFile: File
        get() = store.pictureFile

    fun current(): Subscription? = store.read()

    fun fits(picture: Download.Done): Boolean = screens.fits(picture.size)

    fun preview(
        link: WallpaperLink,
        done: (Download) -> Unit,
    ) {
        run({ updater.download(link, ASKED_LIMIT) }, done)
    }

    fun turnOn(
        link: WallpaperLink,
        target: Target,
        picture: Download.Done,
        done: (Problem?) -> Unit,
    ) {
        askedProblem = null
        run({ updater.turnOn(link, target, picture) }, done)
    }

    fun turnOff() {
        askedProblem = null
        store.clear()
        turnOffSchedule()
        onChange?.invoke()
    }

    fun updateNow() {
        askedProblem = null
        update(isAsked = true, ASKED_LIMIT) { askedProblem = it }
    }

    fun updateIfDue(
        limit: Duration = ASKED_LIMIT,
        done: () -> Unit = {},
    ) {
        update(isAsked = false, limit) { done() }
    }

    fun reschedule() {
        val subscription = store.read() ?: return

        updater.plan(subscription, Attempt.now())
    }

    fun forgetAskedProblem() {
        askedProblem = null
    }

    private fun update(
        isAsked: Boolean,
        limit: Duration,
        done: (Problem?) -> Unit,
    ) {
        running++
        onChange?.invoke()
        run({ updater.update(isAsked, limit) }) {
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
    }
}
