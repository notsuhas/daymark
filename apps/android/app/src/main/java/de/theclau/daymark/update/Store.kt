package de.theclau.daymark.update

import android.annotation.SuppressLint
import android.content.Context
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.notes.DayResult
import de.theclau.daymark.notes.Notes
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/**
 * Saves the subscription and its picture on this phone only. The manifest turns backups off. It
 * commits at once because Android may stop the app right after an update.
 */
@SuppressLint("ApplySharedPref")
class Store(
    context: Context,
) {
    val pictureFile = File(context.noBackupFilesDir, "wallpaper.png")
    private val saved = context.getSharedPreferences("subscription", Context.MODE_PRIVATE)

    @Synchronized
    fun read(): Subscription? {
        val id = saved.getString("id", null) ?: return null
        val link = WallpaperLink.parse(text("link")) ?: return null

        return Subscription(
            id = id,
            link = link,
            picture =
                ShownPicture(
                    day = LocalDate.ofEpochDay(saved.getLong("day", 0)),
                    hash = text("hash"),
                    mark = text("mark"),
                ),
            updatedAt = moment("updatedAt"),
            attemptAt = moment("attemptAt"),
            wokeAt = moment("wokeAt"),
            failures = saved.getInt("failures", 0),
            problem = saved.getString("problem", null)?.let(Problem::valueOf),
            wasStopped = saved.getBoolean("wasStopped", false),
            notes = readNotes(),
            designZone = saved.getString("designZone", null)?.let(ZoneId::of),
        )
    }

    private fun readNotes(): Notes =
        Notes(
            results = days("results") { requireNotNull(DayResult.of(it)) },
            waiting = days("waiting", DayResult::of),
            distances = days("distances", String::toDouble),
            changes = saved.getInt("changes", 0),
            drawn = saved.getInt("drawn", 0),
            attemptAt = moment("notesAttemptAt"),
            failures = saved.getInt("notesFailures", 0),
            problem = saved.getString("notesProblem", null)?.let(Problem::valueOf),
        )

    /** False when the phone couldn't save it. */
    @Synchronized
    fun write(subscription: Subscription): Boolean {
        val notes = subscription.notes

        return saved
            .edit()
            .putString("id", subscription.id)
            .putString("link", subscription.link.withKey)
            .putLong("day", subscription.picture.day.toEpochDay())
            .putString("hash", subscription.picture.hash)
            .putString("mark", subscription.picture.mark)
            .putLong("updatedAt", subscription.updatedAt.toEpochMilli())
            .putLong("attemptAt", subscription.attemptAt.toEpochMilli())
            .putLong("wokeAt", subscription.wokeAt.toEpochMilli())
            .putInt("failures", subscription.failures)
            .putString("problem", subscription.problem?.name)
            .putBoolean("wasStopped", subscription.wasStopped)
            .putString("designZone", subscription.designZone?.id)
            .putString("results", line(notes.results) { it.word })
            .putString("waiting", line(notes.waiting) { it?.word ?: CLEARED })
            .putString("distances", line(notes.distances, Double::toString))
            .putInt("changes", notes.changes)
            .putInt("drawn", notes.drawn)
            .putLong("notesAttemptAt", notes.attemptAt.toEpochMilli())
            .putInt("notesFailures", notes.failures)
            .putString("notesProblem", notes.problem?.name)
            .commit()
    }

    /**
     * Changes what is saved right now, so a note made during an update isn't lost. Does nothing
     * when updates were turned off or moved to another link in the meantime.
     */
    @Synchronized
    fun change(
        id: String,
        edit: (Subscription) -> Subscription,
    ) {
        read()?.takeIf { it.id == id }?.let { write(edit(it)) }
    }

    @Synchronized
    fun clear() {
        saved.edit().clear().commit()
        pictureFile.delete()
    }

    private fun text(key: String): String = saved.getString(key, null).orEmpty()

    /** One line such as "2027-01-01 win,2027-01-02 loss". */
    private fun <T> line(
        days: Map<LocalDate, T>,
        word: (T) -> String,
    ): String = days.entries.joinToString(",") { (day, value) -> "$day ${word(value)}" }

    private fun <T> days(
        key: String,
        value: (String) -> T,
    ): Map<LocalDate, T> =
        text(key).split(',').filter(String::isNotEmpty).associate {
            LocalDate.parse(it.substringBefore(' ')) to value(it.substringAfter(' '))
        }

    private fun moment(key: String): Instant = Instant.ofEpochMilli(saved.getLong(key, 0))

    private companion object {
        /** A day whose note has to be cleared on the server. */
        const val CLEARED = "none"
    }
}
