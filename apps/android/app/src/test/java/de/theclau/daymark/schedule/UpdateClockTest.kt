package de.theclau.daymark.schedule

import de.theclau.daymark.download.Problem
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

class UpdateClockTest {
    private fun due(
        day: String,
        link: String,
        phone: String = link,
        updateAt: String? = null,
    ): String =
        UpdateClock
            .dueAt(
                LocalDate.parse(day),
                ZoneId.of(link),
                ZoneId.of(phone),
                updateAt?.let(LocalTime::parse),
            ).toString()

    @Test
    fun `is due a minute after midnight in the link's zone`() {
        assertEquals("2026-12-31T18:31:00Z", due("2026-12-31", "Asia/Kolkata", "Europe/Paris"))
        assertEquals("2027-01-01T08:01:00Z", due("2026-12-31", "America/Los_Angeles"))
    }

    @Test
    fun `follows daylight saving`() {
        // Berlin moves from UTC+1 to UTC+2 during March 28 and back during October 31.
        assertEquals("2027-03-27T23:01:00Z", due("2027-03-27", "Europe/Berlin"))
        assertEquals("2027-03-28T22:01:00Z", due("2027-03-28", "Europe/Berlin"))
        assertEquals("2027-10-31T23:01:00Z", due("2027-10-31", "Europe/Berlin"))
        // Clocks in Beirut jump from midnight to one on March 28.
        assertEquals("2027-03-27T22:01:00Z", due("2027-03-27", "Asia/Beirut"))
    }

    @Test
    fun `waits for the chosen time on the phone's clock`() {
        fun at(
            time: String,
            phone: String,
        ) = due("2026-12-31", "Asia/Kolkata", phone, time)

        assertEquals("2027-01-01T00:30:00Z", at("06:00", "Asia/Kolkata"))
        // The day changes at 19:31 in Paris, so six in the morning is the next one there.
        assertEquals("2027-01-01T05:00:00Z", at("06:00", "Europe/Paris"))
        assertEquals("2026-12-31T21:00:00Z", at("22:00", "Europe/Paris"))
        // Half past two doesn't exist in Berlin on March 28, so it runs an hour later.
        assertEquals(
            "2027-03-28T01:30:00Z",
            due("2027-03-27", "Europe/Berlin", updateAt = "02:30"),
        )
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
    fun `waits longer after each failure and never gives up`() {
        val waits = (1..7).map { Duration.between(dueAt, next(dueAt, it)).toMinutes() }

        assertEquals(listOf(2L, 10L, 30L, 60L, 120L, 120L, 120L), waits)
        assertEquals(dueAt + Duration.ofDays(1), next(dueAt, 5, problem = Problem.LINK_GONE))
    }

    @Test
    fun `runs as soon as there is a network after being offline`() {
        assertEquals(dueAt, next(dueAt, 1, problem = Problem.OFFLINE))
    }

    @Test
    fun `isn't thrown off when the clock is moved back`() {
        val attemptAt = dueAt + Duration.ofDays(400)

        assertEquals(dueAt + Duration.ofMinutes(2), next(dueAt, 1, attemptAt))
    }
}
