package de.theclau.daymark.update

import android.annotation.SuppressLint
import android.content.Context
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.wallpaper.Target
import java.io.File
import java.time.Instant
import java.time.LocalDate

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
            target = Target.valueOf(text("target")),
            picture =
                ShownPicture(
                    day = LocalDate.ofEpochDay(saved.getLong("day", 0)),
                    hash = text("hash"),
                    mark = text("mark"),
                ),
            updatedAt = moment("updatedAt"),
            attemptAt = moment("attemptAt"),
            failures = saved.getInt("failures", 0),
            problem = saved.getString("problem", null)?.let(Problem::valueOf),
            wasStopped = saved.getBoolean("wasStopped", false),
        )
    }

    @Synchronized
    fun write(subscription: Subscription) {
        saved
            .edit()
            .putString("id", subscription.id)
            .putString("link", subscription.link.url)
            .putString("target", subscription.target.name)
            .putLong("day", subscription.picture.day.toEpochDay())
            .putString("hash", subscription.picture.hash)
            .putString("mark", subscription.picture.mark)
            .putLong("updatedAt", subscription.updatedAt.toEpochMilli())
            .putLong("attemptAt", subscription.attemptAt.toEpochMilli())
            .putInt("failures", subscription.failures)
            .putString("problem", subscription.problem?.name)
            .putBoolean("wasStopped", subscription.wasStopped)
            .commit()
    }

    /** Does nothing when updates were turned off or changed while this one was running. */
    @Synchronized
    fun replace(subscription: Subscription) {
        if (saved.getString("id", null) == subscription.id) write(subscription)
    }

    @Synchronized
    fun clear() {
        saved.edit().clear().commit()
        pictureFile.delete()
    }

    private fun text(key: String): String = saved.getString(key, null).orEmpty()

    private fun moment(key: String): Instant = Instant.ofEpochMilli(saved.getLong(key, 0))
}
