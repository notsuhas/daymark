package de.theclau.daymark

import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.view.View
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.By
import androidx.test.uiautomator.Direction
import androidx.test.uiautomator.UiDevice
import androidx.test.uiautomator.Until
import de.theclau.daymark.ui.MainActivity
import de.theclau.daymark.ui.PreviewActivity
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class TurnOnTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()
    private val app: Context = instrumentation.targetContext
    private val device = UiDevice.getInstance(instrumentation)

    private val clipboard = app.getSystemService(ClipboardManager::class.java)

    @Before
    fun startClean() {
        FakeSite.start()
        instrumentation.runOnMainSync { DaymarkApp.updates(app).turnOff() }
        device.wakeUp()
        device.executeShellCommand("wm dismiss-keyguard")
    }

    @Test
    fun turningThePhoneRightAfterTurnOnKeepsThePicture() {
        val preview = openPreview()

        instrumentation.runOnMainSync {
            preview.findViewById<View>(R.id.preview_confirm).performClick()
            // The same as turning the phone: this screen goes away and a new one takes over.
            preview.recreate()
        }

        assertNotNull(find(R.string.status_title))

        val picture = DaymarkApp.updates(app).pictureFile

        assertNotNull("The picture is kept", BitmapFactory.decodeFile(picture.path))
    }

    @Test
    fun aPhoneThatCannotSaveThePictureShowsAProblem() {
        val picture = DaymarkApp.updates(app).pictureFile

        // Nothing can replace a folder with something in it, just like on a full phone.
        picture.resolve("full").mkdirs()

        try {
            val preview = openPreview()

            instrumentation.runOnMainSync {
                preview.findViewById<View>(R.id.preview_confirm).performClick()
            }

            assertNotNull(find(R.string.problem_storage))
            assertNull(DaymarkApp.updates(app).current())
        } finally {
            picture.deleteRecursively()
        }
    }

    @Test
    fun aPastedSavedLinkOffersNotesAndIsCopiedWithoutItsKey() {
        instrumentation.startActivitySync(
            Intent(app, MainActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK),
        )
        find(R.string.choose_paste)
        instrumentation.runOnMainSync {
            clipboard.setPrimaryClip(ClipData.newPlainText(null, FakeSite.LINK))
        }
        find(R.string.choose_paste).click()
        find(R.string.preview_confirm).click()
        find(R.string.day_win).click()

        assertNotNull(find(R.string.day_clear))

        device.wait(Until.findObject(By.scrollable(true)), WAIT_MS).scrollUntil(
            Direction.DOWN,
            Until.hasObject(By.text(app.getString(R.string.status_copy))),
        )
        find(R.string.status_copy).click()

        val link = FakeSite.LINK.substringBefore('#')

        assertTrue(device.wait({ copied() == link }, WAIT_MS))
    }

    private fun copied(): String {
        var text = ""

        instrumentation.runOnMainSync {
            text = "${clipboard.primaryClip?.getItemAt(0)?.text}"
        }

        return text
    }

    private fun openPreview(): Activity {
        val preview =
            instrumentation.startActivitySync(
                Intent(app, PreviewActivity::class.java)
                    .setAction(Intent.ACTION_SEND)
                    .putExtra(Intent.EXTRA_TEXT, FakeSite.LINK)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            )

        assertNotNull(find(R.string.preview_confirm))

        return preview
    }

    private fun find(text: Int) =
        requireNotNull(device.wait(Until.findObject(By.text(app.getString(text))), WAIT_MS)) {
            "Not on screen: ${app.getString(text)}"
        }

    private companion object {
        const val WAIT_MS = 15_000L
    }
}
