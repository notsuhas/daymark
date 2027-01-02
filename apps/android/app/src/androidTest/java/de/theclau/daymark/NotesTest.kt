package de.theclau.daymark

import android.content.Context
import androidx.test.platform.app.InstrumentationRegistry
import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.notes.DayResult
import de.theclau.daymark.update.Updates
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Before
import org.junit.Test
import java.time.LocalDate
import java.time.ZoneOffset
import java.util.concurrent.CompletableFuture
import java.util.concurrent.TimeUnit

/** Notes from the app to the server and back, with the real storage and job. */
class NotesTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()
    private val app: Context = instrumentation.targetContext
    private val updates: Updates = DaymarkApp.updates(app)
    private val link = requireNotNull(WallpaperLink.parse(FakeSite.LINK))

    /** The design's zone, which isn't always the phone's. */
    private val today = LocalDate.now(ZoneOffset.UTC)

    private val notes
        get() = requireNotNull(updates.current()).notes

    @Before
    fun turnOn() {
        FakeSite.start()
        instrumentation.runOnMainSync { updates.turnOff() }

        val picture = wait { done -> updates.preview(link, done) } as Download.Done

        assertNull(wait { done -> updates.turnOn(link, picture, done) })
    }

    @Test
    fun aNoteReachesTheServerAndThePicture() {
        val before = requireNotNull(updates.current()).picture.hash

        note(DayResult.WIN)

        assertEquals("win", FakeSite.days.getJSONObject("$today").getString("result"))
        assertEquals(DayResult.WIN, notes.on(today))
        assertFalse(notes.isPending)
        assertNotEquals(before, updates.current()?.picture?.hash)

        note(DayResult.WIN)

        assertFalse(FakeSite.days.getJSONObject("$today").has("result"))
        assertNull(notes.on(today))
        FakeSite.requests.forEach {
            assertFalse("The key is in an address", FakeSite.KEY in it.address)
        }
    }

    @Test
    fun aNoteMadeWithoutAConnectionIsKeptAndSentLater() {
        FakeSite.isReachable = false
        note(DayResult.LOSS)

        assertEquals(DayResult.LOSS, notes.on(today))
        assertEquals(Problem.UNREACHABLE, notes.problem)

        FakeSite.isReachable = true
        job()

        assertEquals("loss", FakeSite.days.getJSONObject("$today").getString("result"))
        assertFalse(notes.isPending)
        assertNull(notes.problem)
    }

    @Test
    fun turningOffDeletesTheKeyAndTheNotes() {
        note(DayResult.WIN)
        instrumentation.runOnMainSync { updates.turnOff() }

        val saved = app.getSharedPreferences("subscription", Context.MODE_PRIVATE).all

        assertEquals(emptyMap<String, Any>(), saved)
    }

    private fun note(result: DayResult) {
        instrumentation.runOnMainSync { updates.toggle(today, result) }
        job()
    }

    /** What the job does. The real one may run too, and then finds nothing left to do. */
    private fun job() {
        wait { done -> updates.updateIfDue { done(Unit) } }
    }

    private fun <T> wait(start: ((T) -> Unit) -> Unit): T {
        val result = CompletableFuture<T>()

        instrumentation.runOnMainSync { start(result::complete) }

        return result.get(30, TimeUnit.SECONDS)
    }
}
