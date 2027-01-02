package de.theclau.daymark

import android.app.WallpaperManager
import android.app.job.JobScheduler
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.By
import androidx.test.uiautomator.Direction
import androidx.test.uiautomator.UiDevice
import androidx.test.uiautomator.Until
import de.theclau.daymark.download.Connection
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

/** The one thing the app is for, on a real phone screen and against the real server. */
class JourneyTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()
    private val app: Context = instrumentation.targetContext
    private val device = UiDevice.getInstance(instrumentation)

    private val lockScreen: Int
        get() = WallpaperManager.getInstance(app).getWallpaperId(WallpaperManager.FLAG_LOCK)

    @Before
    fun startClean() {
        instrumentation.runOnMainSync { DaymarkApp.updates(app).turnOff() }
        device.wakeUp()
        device.executeShellCommand("wm dismiss-keyguard")
    }

    @After
    fun reconnect() = setNetwork(isOn = true)

    @Test
    fun pastedLinkBecomesTheLockScreenAndStaysWhenOffline() {
        val before = lockScreen

        app.startActivity(
            Intent(app, de.theclau.daymark.ui.MainActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK),
        )
        find(R.string.choose_paste)
        copy(LINK)
        find(R.string.choose_paste).click()

        find(R.string.preview_confirm)
        assertEquals("A preview must not change anything", before, lockScreen)
        find(R.string.preview_confirm).click()

        find(R.string.status_title)

        val shown = lockScreen

        assertNotEquals("The lock screen has a new wallpaper", before, shown)
        assertTrue("The next update survives a restart", plannedJob().isPersisted)

        setNetwork(isOn = false)
        find(R.string.status_update).click()
        find(R.string.problem_offline)
        assertEquals("The old wallpaper stays", shown, lockScreen)
        assertNotNull(plannedJob())

        copy("")
        scrollTo(R.string.status_copy)
        find(R.string.status_copy).click()
        assertTrue("The link can be edited on the site", device.wait({ copied() == LINK }, WAIT_MS))
    }

    private fun find(text: Int) =
        requireNotNull(device.wait(Until.findObject(By.text(app.getString(text))), WAIT_MS)) {
            "Not on screen: ${app.getString(text)}"
        }

    /** Only scrolls when it has to. A tap while the page stretches at its end does nothing. */
    private fun scrollTo(text: Int) {
        val wanted = By.text(app.getString(text))

        if (device.hasObject(wanted)) return

        device
            .findObject(By.scrollable(true))
            .scrollUntil(Direction.DOWN, Until.hasObject(wanted))
    }

    private fun plannedJob() =
        requireNotNull(app.getSystemService(JobScheduler::class.java).allPendingJobs.singleOrNull())

    private fun copy(text: String) {
        instrumentation.runOnMainSync {
            app
                .getSystemService(ClipboardManager::class.java)
                .setPrimaryClip(ClipData.newPlainText(null, text))
        }
    }

    private fun copied(): String {
        var text = ""

        instrumentation.runOnMainSync {
            val clip = app.getSystemService(ClipboardManager::class.java).primaryClip

            text = clip?.getItemAt(0)?.text.toString()
        }

        return text
    }

    private fun setNetwork(isOn: Boolean) {
        val state = if (isOn) "enable" else "disable"

        device.executeShellCommand("svc wifi $state")
        device.executeShellCommand("svc data $state")
        // It takes a moment, and an update in between would still work.
        assertTrue(device.wait({ Connection(app).isOnline() == isOn }, WAIT_MS))
    }

    private companion object {
        const val LINK =
            "${BuildConfig.SERVER}/wallpaper.png?cal=year&w=1080&h=2400&tz=Asia/Kolkata"
        const val WAIT_MS = 20_000L
    }
}
