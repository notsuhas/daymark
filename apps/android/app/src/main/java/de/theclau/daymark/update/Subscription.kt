package de.theclau.daymark.update

import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.notes.Notes
import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.schedule.UpdateClock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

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
    val notes: Notes = Notes(),
    /** Where the day changes in the design of a saved wallpaper, which its link may not say. */
    val designZone: ZoneId? = null,
) {
    fun zone(moment: Moment): ZoneId = designZone ?: link.zone ?: moment.phoneZone

    fun today(moment: Moment): LocalDate = moment.at.atZone(zone(moment)).toLocalDate()

    fun dueAt(moment: Moment): Instant {
        // After flying west it can be yesterday again, so tomorrow's picture is wrong already.
        if (picture.day > today(moment)) return updatedAt

        return UpdateClock.dueAt(picture.day, zone(moment), moment.phoneZone, moment.updateAt)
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

    /**
     * After an update that drew the picture with [drawn] changes. A [problem] kept the old picture,
     * and [unsent] is why notes or distances are still waiting.
     */
    fun tried(
        problem: Problem?,
        unsent: Problem?,
        drawn: Int,
        moment: Moment,
    ): Subscription {
        val left = problem ?: unsent
        val seen = if (problem == null) notes.copy(drawn = drawn) else notes
        val after =
            when {
                left == null -> seen.settled()
                unsent != null || seen.isPending -> seen.failed(left, moment.at)
                else -> seen
            }
        val next = copy(notes = after)

        // Today's picture is still up, so a failed extra update changes nothing.
        return if (problem != null && isDue(moment)) next.failed(problem, moment) else next
    }
}
