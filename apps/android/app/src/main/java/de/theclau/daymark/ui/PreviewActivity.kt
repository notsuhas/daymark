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
import de.theclau.daymark.ui.phone.PhoneView
import de.theclau.daymark.update.Preview
import de.theclau.daymark.update.Updates
import de.theclau.daymark.wallpaper.Target

/** Any app can open this with a link, so nothing changes until the person taps the button. */
class PreviewActivity : Activity() {
    private lateinit var updates: Updates
    private lateinit var phone: PhoneView
    private lateinit var preview: Preview

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        updates = DaymarkApp.updates(this)
        setContentView(R.layout.preview)

        val current = updates.current()
        val kept = lastNonConfigurationInstance as? Preview

        preview = kept ?: Preview(updates)
        phone = findViewById(R.id.preview_picture)
        phone.hasClock = updates.settings().target != Target.HOME
        findViewById<View>(R.id.header_settings).setOnClickListener {
            startActivity(Intent(this, SettingsActivity::class.java))
        }
        findViewById<View>(R.id.preview_retry).setOnClickListener { preview.load() }
        findViewById<View>(R.id.preview_cancel).setOnClickListener { finish() }
        findViewById<Button>(R.id.preview_confirm).apply {
            setOnClickListener { preview.turnOn() }
            if (current != null) setText(R.string.preview_replace)
        }

        preview.onChange = ::render

        if (kept == null) preview.open(IncomingLink.from(intent)) else render()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        preview.open(IncomingLink.from(intent))
    }

    /** Hands the preview to the screen that replaces this one when the phone is turned. */
    override fun onRetainNonConfigurationInstance(): Any = preview

    override fun onDestroy() {
        if (isChangingConfigurations) preview.onChange = null else preview.close()
        super.onDestroy()
    }

    private fun render() {
        when (val state = preview.state) {
            is Preview.State.Loading -> showLoading()
            is Preview.State.Ready -> showPicture(state.picture, canConfirm = true)
            is Preview.State.TurningOn -> showPicture(state.picture, canConfirm = false)
            is Preview.State.On -> openStatus()
            is Preview.State.Failed -> showProblem(state.problem)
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

    private fun showPicture(
        picture: Download.Done,
        canConfirm: Boolean,
    ) {
        findViewById<Button>(R.id.preview_confirm).isEnabled = canConfirm
        phone.show(picture.file)
        findViewById<TextView>(R.id.preview_server).text =
            getString(R.string.preview_server, preview.link?.server)
        findViewById<TextView>(R.id.preview_place).setText(
            when (updates.settings().target) {
                Target.LOCK -> R.string.preview_lock
                Target.HOME -> R.string.preview_home
                Target.BOTH -> R.string.preview_both
            },
        )
        setVisible(R.id.preview_loading, false)
        setVisible(R.id.preview_note, !updates.fits(picture))
        setVisible(R.id.preview_choice, true)
    }

    private fun showProblem(problem: Problem?) {
        showLoading()
        setVisible(R.id.preview_stage, false)
        findViewById<TextView>(R.id.preview_problem).setText(
            problem?.message() ?: R.string.preview_wrong_link,
        )
        setVisible(R.id.preview_problem, true)
        setVisible(R.id.preview_retry, problem?.isLasting == false)
        findViewById<Button>(R.id.preview_cancel).setText(R.string.preview_close)
    }

    private fun setVisible(
        id: Int,
        isVisible: Boolean,
    ) {
        findViewById<View>(id).visibility = if (isVisible) View.VISIBLE else View.GONE
    }
}
