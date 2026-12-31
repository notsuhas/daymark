package de.theclau.daymark.update

import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.schedule.UpdateClock
import java.time.Instant

/** Everything the app remembers while daily updates are on. */
data class Subscription(
    val id: String,
    val link: WallpaperLink,
    val picture: ShownPicture,
    val updatedAt: Instant,
    val attemptAt: Instant,
    val wokeAt: Instant,
    val failures: Int = 0,
    val problem: Problem? = null,
    val wasStopped: Boolean = false,
) {
    fun dueAt(moment: Moment): Instant {
        val zone = link.zone ?: moment.phoneZone

        // After flying west it can be yesterday again, so tomorrow's picture is wrong already.
        if (picture.day > moment.at.atZone(zone).toLocalDate()) return updatedAt

        return UpdateClock.dueAt(picture.day, zone, moment.phoneZone, moment.updateAt)
    }

    fun isDue(moment: Moment): Boolean = moment.at >= dueAt(moment)

    fun nextRun(moment: Moment): Instant =
        UpdateClock.nextRun(dueAt(moment), moment.at, attemptAt, failures, problem)

    /** Android let the app run. Notices when it should have done that much earlier. */
    fun awake(moment: Moment): Subscription {
        val isStopped =
            UpdateClock.wasStopped(
                dueAt = dueAt(moment),
                now = moment.at,
                wokeAt = wokeAt,
                bootedAt = moment.bootedAt,
            )

        return copy(wokeAt = moment.at, wasStopped = wasStopped || isStopped)
    }

    fun updated(
        shown: ShownPicture,
        moment: Moment,
    ): Subscription {
        val isOnTime = isDue(moment) && !UpdateClock.isLate(dueAt(moment), moment.at)
        val next = copy(picture = shown, updatedAt = moment.at, attemptAt = moment.at)

        return next.copy(
            // Just after midnight the server can still be on yesterday, so try again soon.
            failures = if (next.isDue(moment)) failures + 1 else 0,
            problem = null,
            wasStopped = wasStopped && !isOnTime,
        )
    }

    fun failed(
        problem: Problem,
        moment: Moment,
    ): Subscription = copy(attemptAt = moment.at, failures = failures + 1, problem = problem)
}
