package de.theclau.daymark.notes

import de.theclau.daymark.download.Problem
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Duration
import java.time.Instant
import java.time.LocalDate

class NotesTest {
    private val now = Instant.parse("2027-01-02T12:00:00Z")
    private val today = LocalDate.parse("2027-01-02")

    private fun heard(
        notes: Notes,
        vararg results: Pair<LocalDate, DayResult>,
    ) = notes.heard(SavedNotes(results.toMap(), zone = null), since = today.minusDays(2))

    @Test
    fun `changes and clears a note before it is sent`() {
        val won = Notes().toggled(today, DayResult.WIN)
        val lost = won.toggled(today, DayResult.LOSS)
        val cleared = lost.toggled(today, DayResult.LOSS)

        assertEquals(DayResult.WIN, won.on(today))
        assertEquals(DayResult.LOSS, lost.on(today))
        assertNull(cleared.on(today))
        assertTrue("The server still has to hear about it", today in cleared.waiting)
    }

    @Test
    fun `keeps a note that changed while the one before it was being sent`() {
        val sending = Notes().toggled(today, DayResult.WIN)
        val changed = sending.toggled(today, DayResult.LOSS)
        val after = heard(changed.sent(today, DayResult.WIN), today to DayResult.WIN)

        assertEquals(DayResult.LOSS, after.on(today))
        assertTrue(after.isPending)
    }

    @Test
    fun `isn't done until the picture shows the note`() {
        val sent = heard(Notes().toggled(today, DayResult.WIN).sent(today, DayResult.WIN))

        assertTrue(sent.isPending)
        assertFalse(sent.copy(drawn = sent.changes).isPending)
    }

    @Test
    fun `sends at once when online again and waits after other failures`() {
        val noted = Notes().toggled(today, DayResult.WIN)
        val offline = noted.failed(Problem.OFFLINE, now)
        val refused = offline.failed(Problem.SERVER, now)

        assertTrue(requireNotNull(noted.nextRun(now)) <= now)
        assertEquals(now, offline.nextRun(now))
        assertEquals(now + Duration.ofMinutes(10), refused.nextRun(now))
        assertNull(Notes().nextRun(now))
    }
}
