package de.theclau.daymark.schedule

import de.theclau.daymark.download.Problem
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

class UpdateClockTest {
    private fun due(
        day: String,
        zone: String,
    ): String = UpdateClock.dueAt(LocalDate.parse(day), ZoneId.of(zone)).toString()

    @Test
    fun `is due a minute after midnight in the link's zone`() {
        assertEquals("2026-12-31T18:31:00Z", due("2026-12-31", "Asia/Kolkata"))
        assertEquals("2027-01-01T08:01:00Z", due("2026-12-31", "America/Los_Angeles"))
        assertEquals("2026-12-31T10:01:00Z", due("2026-12-31", "Pacific/Kiritimati"))
    }

    @Test
    fun `follows daylight saving on short and long days`() {
        // Berlin moves from UTC+1 to UTC+2 during March 28 and back during October 31.
        assertEquals("2027-03-27T23:01:00Z", due("2027-03-27", "Europe/Berlin"))
        assertEquals("2027-03-28T22:01:00Z", due("2027-03-28", "Europe/Berlin"))
        assertEquals("2027-10-31T23:01:00Z", due("2027-10-31", "Europe/Berlin"))
    }

    @Test
    fun `starts the day late where midnight is skipped`() {
        // Clocks in Beirut jump from midnight to one on March 28.
        assertEquals("2027-03-27T22:01:00Z", due("2027-03-27", "Asia/Beirut"))
    }

    private val dueAt = Instant.parse("2027-01-01T00:01:00Z")

    private fun next(
        now: Instant,
        failures: Int,
        attemptAt: Instant = now,
        problem: Problem? = Problem.UNREACHABLE,
    ): Instant = UpdateClock.nextRun(dueAt, now, attemptAt, failures, problem)

    @Test
    fun `runs at once when days were missed`() {
        val now = dueAt + Duration.ofDays(3)

        assertTrue(next(now, failures = 0, problem = null) <= now)
    }

    @Test
    fun `waits longer after each failure and keeps trying`() {
        val waits = (1..8).map { Duration.between(dueAt, next(dueAt, it)).toMinutes() }

        assertEquals(listOf(2L, 10L, 30L, 60L, 120L, 120L, 120L, 120L), waits)
    }

    @Test
    fun `tries a dead link once a day`() {
        assertEquals(dueAt + Duration.ofDays(1), next(dueAt, 5, problem = Problem.LINK_GONE))
    }

    @Test
    fun `waits only for a network after being offline once`() {
        assertEquals(dueAt, next(dueAt, 1, problem = Problem.OFFLINE))
        assertEquals(
            dueAt + Duration.ofMinutes(10),
            next(dueAt, 2, problem = Problem.OFFLINE),
        )
    }

    @Test
    fun `isn't thrown off when the clock is moved back`() {
        val attemptAt = dueAt + Duration.ofDays(400)

        assertEquals(dueAt + Duration.ofMinutes(2), next(dueAt, 1, attemptAt))
    }

    private fun stopped(
        now: Instant,
        attemptAt: Instant = dueAt - Duration.ofHours(20),
        bootedAt: Instant = dueAt - Duration.ofDays(9),
    ): Boolean = UpdateClock.wasStopped(dueAt, now, attemptAt, bootedAt)

    @Test
    fun `notices when the phone never let an update start`() {
        assertTrue(stopped(now = dueAt + Duration.ofHours(8)))
        assertFalse(stopped(now = dueAt + Duration.ofHours(1)))
    }

    @Test
    fun `doesn't blame a phone that was off or offline`() {
        val morning = dueAt + Duration.ofHours(8)

        assertFalse(stopped(morning, bootedAt = morning - Duration.ofMinutes(5)))
        assertFalse(stopped(morning, attemptAt = dueAt + Duration.ofMinutes(1)))
    }
}
