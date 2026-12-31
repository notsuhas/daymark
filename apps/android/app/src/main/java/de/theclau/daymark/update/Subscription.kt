package de.theclau.daymark.update

import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.schedule.UpdateClock
import de.theclau.daymark.wallpaper.Target
import java.time.Instant
import java.time.ZoneId

/** Everything the app remembers while daily updates are on. */
data class Subscription(
    val id: String,
    val link: WallpaperLink,
    val target: Target,
    val picture: ShownPicture,
    val updatedAt: Instant,
    val attemptAt: Instant,
    val failures: Int = 0,
    val problem: Problem? = null,
    val wasStopped: Boolean = false,
) {
    fun dueAt(phoneZone: ZoneId): Instant = UpdateClock.dueAt(picture.day, link.zone ?: phoneZone)

    fun nextRun(
        now: Instant,
        phoneZone: ZoneId,
    ): Instant = UpdateClock.nextRun(dueAt(phoneZone), now, attemptAt, failures, problem)

    fun updated(
        shown: ShownPicture,
        attempt: Attempt,
    ): Subscription {
        val next = copy(picture = shown, updatedAt = attempt.at, attemptAt = attempt.at)
        // Just after midnight the site can still be on yesterday, so try again soon.
        val isStillOld = attempt.at >= next.dueAt(attempt.phoneZone)
        val isEarly = attempt.at < dueAt(attempt.phoneZone)

        return next.copy(
            failures = if (isStillOld) failures + 1 else 0,
            problem = null,
            wasStopped = if (isEarly) wasStopped else isStopped(attempt),
        )
    }

    fun failed(
        problem: Problem,
        attempt: Attempt,
    ): Subscription =
        copy(
            attemptAt = attempt.at,
            failures = failures + 1,
            problem = problem,
            wasStopped = wasStopped || isStopped(attempt),
        )

    private fun isStopped(attempt: Attempt): Boolean =
        UpdateClock.wasStopped(
            dueAt = dueAt(attempt.phoneZone),
            now = attempt.at,
            attemptAt = attemptAt,
            bootedAt = attempt.bootedAt,
        )
}
