package de.theclau.daymark.schedule

import de.theclau.daymark.download.Problem
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/** Decides when the next wallpaper is due. It never reads the clock itself. */
object UpdateClock {
    /** The phone and the site can disagree by a few seconds about when midnight is. */
    private val MARGIN = Duration.ofMinutes(1)
    private val STOPPED_AFTER = Duration.ofHours(6)
    private val LASTING_DELAY = Duration.ofDays(1)
    private val DELAYS = listOf(2L, 10L, 30L, 60L, 120L).map(Duration::ofMinutes)

    /** When the picture for [day] is out of date. */
    fun dueAt(
        day: LocalDate,
        zone: ZoneId,
    ): Instant = day.plusDays(1).atStartOfDay(zone).toInstant() + MARGIN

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

    /** True when the phone was on for hours after an update was due and never let it start. */
    fun wasStopped(
        dueAt: Instant,
        now: Instant,
        attemptAt: Instant,
        bootedAt: Instant,
    ): Boolean = attemptAt < dueAt && now > maxOf(dueAt, bootedAt) + STOPPED_AFTER
}
