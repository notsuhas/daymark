package de.theclau.daymark.schedule

import de.theclau.daymark.download.Problem
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** Decides when the next wallpaper is due. It never reads the clock itself. */
object UpdateClock {
    /** The phone and the server can disagree by a few seconds about when midnight is. */
    private val MARGIN = Duration.ofMinutes(1)
    private val LATE_AFTER = Duration.ofHours(6)
    private val LASTING_DELAY = Duration.ofDays(1)
    private val DELAYS = listOf(2L, 10L, 30L, 60L, 120L).map(Duration::ofMinutes)

    /**
     * When to replace the picture for [day]. The day changes in [linkZone]. A chosen [updateAt] is
     * on the phone's clock, so then it's the first such time after the day has changed.
     */
    fun dueAt(
        day: LocalDate,
        linkZone: ZoneId,
        phoneZone: ZoneId,
        updateAt: LocalTime?,
    ): Instant {
        val dayChanged = day.plusDays(1).atStartOfDay(linkZone).toInstant() + MARGIN

        if (updateAt == null) return dayChanged

        val date = dayChanged.atZone(phoneZone).toLocalDate()

        return listOf(date, date.plusDays(1))
            .map { it.atTime(updateAt).atZone(phoneZone).toInstant() }
            .first { it >= dayChanged }
    }

    /** [failures] counts tries since the last picture that was up to date. */
    fun nextRun(
        dueAt: Instant,
        now: Instant,
        attemptAt: Instant,
        failures: Int,
        problem: Problem?,
    ): Instant {
        if (failures == 0) return dueAt

        val delay =
            when {
                problem?.isLasting == true -> LASTING_DELAY

                // The job already waits for a network, so it can start the moment there is one.
                problem == Problem.OFFLINE && failures == 1 -> Duration.ZERO

                else -> DELAYS[(failures - 1).coerceAtMost(DELAYS.lastIndex)]
            }
        // The clock may have been moved back since the last try.
        val retryAt = minOf(attemptAt, now) + delay

        return maxOf(dueAt, retryAt)
    }

    fun isLate(
        dueAt: Instant,
        now: Instant,
    ): Boolean = now > dueAt + LATE_AFTER

    /** True when the phone was on for hours after an update was due and never woke the app. */
    fun wasStopped(
        dueAt: Instant,
        now: Instant,
        wokeAt: Instant,
        bootedAt: Instant,
    ): Boolean = wokeAt < dueAt && isLate(maxOf(dueAt, bootedAt), now)
}
