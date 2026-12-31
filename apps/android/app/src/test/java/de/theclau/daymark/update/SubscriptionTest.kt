package de.theclau.daymark.update

import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.wallpaper.Target
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

class SubscriptionTest {
    private val phoneZone = ZoneId.of("Europe/Paris")
    private val evening = Instant.parse("2026-12-31T12:00:00Z")
    private val midnight = Instant.parse("2026-12-31T18:31:00Z")

    private fun subscription(query: String = "cal=year&tz=Asia/Kolkata") =
        Subscription(
            id = "a",
            link =
                requireNotNull(
                    WallpaperLink.parse("https://daymark.theclau.de/wallpaper.png?$query"),
                ),
            target = Target.LOCK,
            picture = picture("2026-12-31"),
            updatedAt = evening,
            attemptAt = evening,
        )

    private fun picture(day: String) = ShownPicture(LocalDate.parse(day), "hash", "1")

    private fun attempt(at: Instant) = Attempt(at, evening.minusSeconds(999_999), phoneZone)

    @Test
    fun `uses the link's zone and then the phone's`() {
        assertEquals(midnight, subscription().dueAt(phoneZone))
        assertEquals(
            Instant.parse("2026-12-31T23:01:00Z"),
            subscription("cal=year").dueAt(phoneZone),
        )
    }

    @Test
    fun `plans tomorrow after an update`() {
        val next = subscription().updated(picture("2027-01-01"), attempt(midnight))

        assertEquals(Instant.parse("2027-01-01T18:31:00Z"), next.nextRun(midnight, phoneZone))
        assertEquals(0, next.failures)
    }

    @Test
    fun `tries again soon when the site is still on yesterday`() {
        val next = subscription().updated(picture("2026-12-31"), attempt(midnight))

        assertEquals(midnight.plusSeconds(120), next.nextRun(midnight, phoneZone))
        assertNull(next.problem)
    }

    @Test
    fun `keeps the picture and its time after a failure`() {
        val before = subscription()
        val after = before.failed(Problem.OFFLINE, attempt(midnight))

        assertEquals(before.picture, after.picture)
        assertEquals(before.updatedAt, after.updatedAt)
        assertEquals(midnight, after.nextRun(midnight, phoneZone))
    }

    @Test
    fun `gives advice after a stopped update until one is on time`() {
        val late = midnight.plusSeconds(8 * 3600)
        val caughtUp = subscription().updated(picture("2027-01-01"), attempt(late))
        val extra = caughtUp.updated(picture("2027-01-01"), attempt(late.plusSeconds(60)))
        val onTime = extra.updated(picture("2027-01-02"), attempt(midnight.plusSeconds(86_400)))

        assertTrue(caughtUp.wasStopped)
        assertTrue(extra.wasStopped)
        assertFalse(onTime.wasStopped)
    }
}
