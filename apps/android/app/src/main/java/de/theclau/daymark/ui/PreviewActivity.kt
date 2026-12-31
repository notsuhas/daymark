package de.theclau.daymark.ui

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.TextView
import de.theclau.daymark.DaymarkApp
import de.theclau.daymark.R
import de.theclau.daymark.download.Download
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.IncomingLink
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.ui.phone.PhoneView
import de.theclau.daymark.update.Updates
import de.theclau.daymark.wallpaper.Target

/** Any app can open this with a link, so nothing changes until the person taps the button. */
class PreviewActivity : Activity() {
    private lateinit var updates: Updates
    private lateinit var phone: PhoneView
    private var link: WallpaperLink? = null
    private var picture: Download.Done? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        updates = DaymarkApp.updates(this)
        setContentView(R.layout.preview)

        val current = updates.current()

        phone = findViewById(R.id.preview_picture)
        phone.hasClock = updates.settings().target != Target.HOME
        findViewById<View>(R.id.header_settings).setOnClickListener {
            startActivity(Intent(this, SettingsActivity::class.java))
        }
        findViewById<View>(R.id.preview_retry).setOnClickListener { load() }
        findViewById<View>(R.id.preview_cancel).setOnClickListener { finish() }
        findViewById<Button>(R.id.preview_confirm).apply {
            setOnClickListener { confirm() }
            if (current != null) setText(R.string.preview_replace)
        }

        open(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        open(intent)
    }

    override fun onDestroy() {
        picture?.file?.delete()
        super.onDestroy()
    }

    private fun open(intent: Intent) {
        link = IncomingLink.from(intent)
        load()
    }

    private fun load() {
        val wanted = link

        picture?.file?.delete()
        picture = null

        if (wanted == null) {
            showProblem(R.string.preview_wrong_link, canRetry = false)

            return
        }

        showLoading()
        updates.preview(wanted) { result ->
            if (isDestroyed || link !== wanted) {
                (result as? Download.Done)?.file?.delete()

                return@preview
            }

            when (result) {
                is Download.Done -> showPicture(result)
                is Download.Failed -> showFailure(result.problem)
            }
        }
    }

    private fun confirm() {
        val wanted = link ?: return
        val shown = picture ?: return
        val button = findViewById<Button>(R.id.preview_confirm)

        button.isEnabled = false
        updates.turnOn(wanted, shown) {
            if (it == null) openStatus() else showFailure(it)
        }
    }

    private fun openStatus() {
        startActivity(
            Intent(this, MainActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK),
        )
        finish()
    }

    private fun showLoading() {
        phone.clear()
        setVisible(R.id.preview_stage, true)
        setVisible(R.id.preview_loading, true)
        setVisible(R.id.preview_problem, false)
        setVisible(R.id.preview_retry, false)
        setVisible(R.id.preview_note, false)
        setVisible(R.id.preview_choice, false)
        findViewById<Button>(R.id.preview_cancel).setText(R.string.preview_cancel)
    }

    private fun showPicture(result: Download.Done) {
        picture = result
        findViewById<Button>(R.id.preview_confirm).isEnabled = true
        phone.show(result.file)
        findViewById<TextView>(R.id.preview_server).text =
            getString(R.string.preview_server, link?.server)
        findViewById<TextView>(R.id.preview_place).setText(
            when (updates.settings().target) {
                Target.LOCK -> R.string.preview_lock
                Target.HOME -> R.string.preview_home
                Target.BOTH -> R.string.preview_both
            },
        )
        setVisible(R.id.preview_loading, false)
        setVisible(R.id.preview_note, !updates.fits(result))
        setVisible(R.id.preview_choice, true)
    }

    private fun showFailure(problem: Problem) {
        showProblem(problem.message(), canRetry = !problem.isLasting)
    }

    private fun showProblem(
        message: Int,
        canRetry: Boolean,
    ) {
        showLoading()
        setVisible(R.id.preview_stage, false)
        findViewById<TextView>(R.id.preview_problem).setText(message)
        setVisible(R.id.preview_problem, true)
        setVisible(R.id.preview_retry, canRetry)
        findViewById<Button>(R.id.preview_cancel).setText(R.string.preview_close)
    }

    private fun setVisible(
        id: Int,
        isVisible: Boolean,
    ) {
        findViewById<View>(id).visibility = if (isVisible) View.VISIBLE else View.GONE
    }
}
