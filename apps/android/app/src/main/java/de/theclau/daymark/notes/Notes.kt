package de.theclau.daymark.notes

import de.theclau.daymark.download.Problem
import de.theclau.daymark.schedule.UpdateClock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/** What the app knows about the last days of a saved wallpaper. */
data class Notes(
    /** What the server has. */
    val results: Map<LocalDate, DayResult> = emptyMap(),
    /** What was noted here and still has to be sent. Null clears a day. */
    val waiting: Map<LocalDate, DayResult?> = emptyMap(),
    /** The kilometers that this phone has sent. */
    val distances: Map<LocalDate, Double> = emptyMap(),
    /** Counts what changed here. The picture is old while it was drawn before the last change. */
    val changes: Int = 0,
    val drawn: Int = 0,
    val attemptAt: Instant = Instant.EPOCH,
    val failures: Int = 0,
    val problem: Problem? = null,
) {
    /** Something still has to be sent or drawn. */
    val isPending: Boolean
        get() = waiting.isNotEmpty() || drawn != changes || failures > 0

    fun on(day: LocalDate): DayResult? = if (day in waiting) waiting[day] else results[day]

    /** Notes a day, or clears it when it already says the same. */
    fun toggled(
        day: LocalDate,
        result: DayResult,
    ): Notes =
        copy(
            waiting = waiting + (day to result.takeIf { on(day) != it }),
            changes = changes + 1,
            failures = 0,
            problem = null,
        )

    /** Keeps a day waiting when it was changed again while it was being sent. */
    fun sent(
        day: LocalDate,
        result: DayResult?,
    ): Notes = if (waiting[day] == result) copy(waiting = waiting - day) else this

    fun walked(
        day: LocalDate,
        kilometers: Double,
    ): Notes = copy(distances = distances + (day to kilometers), changes = changes + 1)

    /** Takes over the server's answer and forgets days before [since]. */
    fun heard(
        saved: SavedNotes,
        since: LocalDate,
    ): Notes =
        copy(
            results = saved.results.filterKeys { it >= since },
            distances = distances.filterKeys { it >= since },
        )

    fun failed(
        problem: Problem,
        at: Instant,
    ): Notes = copy(attemptAt = at, failures = failures + 1, problem = problem)

    fun settled(): Notes = copy(failures = 0, problem = null)

    /** Null when nothing is left to do. */
    fun nextRun(now: Instant): Instant? =
        if (isPending) {
            UpdateClock.nextRun(Instant.EPOCH, now, attemptAt, failures, problem)
        } else {
            null
        }
}

/** The part of a saved wallpaper that the app needs. */
data class SavedNotes(
    val results: Map<LocalDate, DayResult>,
    /** Where its day changes. Null when its design doesn't say. */
    val zone: ZoneId?,
)
