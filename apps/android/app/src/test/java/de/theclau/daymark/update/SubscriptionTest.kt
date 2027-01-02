package de.theclau.daymark.update

import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.notes.DayResult
import de.theclau.daymark.schedule.Moment
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

class SubscriptionTest {
    private val noon = Instant.parse("2026-12-31T12:00:00Z")
    private val midnight = Instant.parse("2026-12-31T18:31:00Z")

    private fun subscription(query: String = "cal=year&tz=Asia/Kolkata") =
        Subscription(
            id = "a",
            link =
                requireNotNull(
                    WallpaperLink.parse("https://daymark.example/wallpaper.png?$query"),
                ),
            picture = picture("2026-12-31"),
            updatedAt = noon,
            attemptAt = noon,
            wokeAt = noon,
        )

    private fun picture(day: String) = ShownPicture(LocalDate.parse(day), "hash", "1")

    private fun moment(
        at: Instant,
        zone: String = "Asia/Kolkata",
        bootedAt: Instant = noon - Duration.ofDays(9),
    ) = Moment(at, bootedAt, ZoneId.of(zone), updateAt = null)

    @Test
    fun `follows the phone to another zone unless the link has one`() {
        val fixed = subscription()
        val following = subscription("cal=year")

        assertEquals(midnight, fixed.nextRun(moment(noon, "Asia/Tokyo")))
        assertEquals(midnight, following.nextRun(moment(noon, "Asia/Kolkata")))
        assertEquals(
            Instant.parse("2026-12-31T15:01:00Z"),
            following.nextRun(moment(noon, "Asia/Tokyo")),
        )
    }

    @Test
    fun `goes back to today after flying west past midnight`() {
        val inTokyo = subscription("cal=year").copy(picture = picture("2027-01-01"))
        val evening = Instant.parse("2026-12-31T16:00:00Z")

        assertFalse(inTokyo.isDue(moment(evening, "Asia/Tokyo")))
        assertTrue(inTokyo.isDue(moment(evening, "Asia/Kolkata")))
    }

    @Test
    fun `plans tomorrow after an update`() {
        val next = subscription().updated(picture("2027-01-01"), moment(midnight))

        assertEquals(midnight + Duration.ofDays(1), next.nextRun(moment(midnight)))
    }

    @Test
    fun `tries again soon when the server is still on yesterday`() {
        val next = subscription().updated(picture("2026-12-31"), moment(midnight))

        assertEquals(midnight + Duration.ofMinutes(2), next.nextRun(moment(midnight)))
        assertNull(next.problem)
    }

    @Test
    fun `keeps the old picture after a failure`() {
        val before = subscription()
        val after = before.failed(Problem.SERVER, moment(midnight))

        assertEquals(before.picture, after.picture)
        assertEquals(before.updatedAt, after.updatedAt)
        assertEquals(midnight + Duration.ofMinutes(2), after.nextRun(moment(midnight)))
    }

    @Test
    fun `says that the phone stopped the app until an update is on time`() {
        val late = moment(midnight + Duration.ofHours(8))
        val noticed = subscription().awake(late)
        val caughtUp = noticed.updated(picture("2027-01-01"), late)
        val nextNight = moment(midnight + Duration.ofDays(1))

        assertTrue(noticed.wasStopped)
        assertTrue(caughtUp.wasStopped)
        assertFalse(caughtUp.updated(picture("2027-01-02"), nextNight).wasStopped)
    }

    @Test
    fun `doesn't blame a phone that was off or offline`() {
        val morning = midnight + Duration.ofHours(8)
        val restarted = moment(morning, bootedAt = morning - Duration.ofMinutes(5))
        val wokeAtMidnight = subscription().awake(moment(midnight + Duration.ofMinutes(20)))

        assertFalse(subscription().awake(restarted).wasStopped)
        assertFalse(wokeAtMidnight.awake(moment(morning)).wasStopped)
    }

    @Test
    fun `waits longer each time a note can't be sent or drawn`() {
        val noted =
            subscription().run {
                copy(notes = notes.toggled(LocalDate.parse("2026-12-31"), DayResult.WIN))
            }
        val sent = noted.copy(notes = noted.notes.copy(waiting = emptyMap()))

        listOf(noted to Problem.SERVER, sent to null).forEach { (before, unsent) ->
            val once = before.tried(Problem.SERVER, unsent, drawn = 1, moment(noon))
            val twice = once.tried(Problem.SERVER, unsent, drawn = 1, moment(noon))

            assertEquals(noon + Duration.ofMinutes(2), once.notes.nextRun(noon))
            assertEquals(noon + Duration.ofMinutes(10), twice.notes.nextRun(noon))
            assertEquals("The daily update isn't late", 0, twice.failures)
        }

        val drawn = sent.tried(problem = null, unsent = null, drawn = 1, moment(noon))

        assertFalse(drawn.notes.isPending)
    }
}
