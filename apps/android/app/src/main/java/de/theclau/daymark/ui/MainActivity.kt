package de.theclau.daymark.ui

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.os.Bundle
import android.text.format.DateUtils
import android.view.View
import android.widget.Button
import android.widget.TextView
import de.theclau.daymark.DaymarkApp
import de.theclau.daymark.R
import de.theclau.daymark.download.Connection
import de.theclau.daymark.download.Problem
import de.theclau.daymark.ui.day.DayRows
import de.theclau.daymark.ui.phone.PhoneView
import de.theclau.daymark.update.Subscription
import de.theclau.daymark.update.Updates
import de.theclau.daymark.wallpaper.Target
import java.time.Instant

/** Shows what is set and when it changes, or how to start when nothing is. */
class MainActivity : Activity() {
    private lateinit var updates: Updates
    private var layout = 0
    private var shownHash: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        updates = DaymarkApp.updates(this)
        render()
    }

    override fun onStart() {
        super.onStart()
        updates.onChange = ::render
        updates.wake()
        updates.refreshNotes()
    }

    override fun onStop() {
        updates.onChange = null
        updates.forgetAskedProblem()
        super.onStop()
    }

    private fun render() {
        val subscription = updates.current()

        if (subscription == null) {
            if (useLayout(R.layout.choose)) ChooseView(this)

            return
        }

        if (useLayout(R.layout.status)) prepareStatus()

        renderStatus(subscription)
    }

    /** True when the layout is new, so its buttons still need connecting. */
    private fun useLayout(wanted: Int): Boolean {
        if (layout == wanted) return false

        layout = wanted
        shownHash = null
        setContentView(wanted)

        return true
    }

    private fun prepareStatus() {
        findViewById<View>(R.id.status_update).setOnClickListener { updates.updateNow() }
        findViewById<View>(R.id.status_change).setOnClickListener {
            startActivity(Intent(this, ChooseActivity::class.java))
        }
        findViewById<View>(R.id.status_copy).setOnClickListener {
            updates.current()?.let { copyLink(it.link) }
        }
        findViewById<View>(R.id.header_settings).setOnClickListener {
            startActivity(Intent(this, SettingsActivity::class.java))
        }
        findViewById<View>(R.id.status_off).setOnClickListener { confirmTurnOff() }
        findViewById<View>(R.id.status_stopped_open).setOnClickListener { openAppSettings() }
        findViewById<TextView>(R.id.status_stopped_text).setText(stoppedAdvice())
    }

    private fun renderStatus(subscription: Subscription) {
        val problem = updates.askedProblem ?: subscription.problem ?: subscription.notes.problem

        val target = updates.settings().target
        val phone = findViewById<PhoneView>(R.id.status_picture)

        phone.hasClock = target != Target.HOME

        if (shownHash != subscription.picture.hash) {
            shownHash = subscription.picture.hash
            phone.show(updates.pictureFile)
        }

        findViewById<TextView>(R.id.status_place).setText(
            when (target) {
                Target.LOCK -> R.string.place_lock
                Target.HOME -> R.string.place_home
                Target.BOTH -> R.string.place_both
            },
        )
        findViewById<TextView>(R.id.status_updated).text = moment(subscription.updatedAt)
        findViewById<TextView>(R.id.status_next).text = nextUpdate(subscription)
        findViewById<TextView>(R.id.status_problem).apply {
            visibility = if (problem == null || updates.isUpdating) View.GONE else View.VISIBLE
            problem?.let { setText(it.message()) }
        }
        DayRows(this, updates).show(subscription)
        findViewById<View>(R.id.status_stopped).visibility =
            if (subscription.wasStopped) View.VISIBLE else View.GONE
        findViewById<Button>(R.id.status_update).apply {
            isEnabled = !updates.isUpdating
            setText(if (updates.isUpdating) R.string.status_updating else R.string.status_update)
        }
    }

    private fun nextUpdate(subscription: Subscription): CharSequence {
        val now = updates.now()
        val next = subscription.nextRun(now)
        val connection = Connection(this)

        return when {
            next > now.at -> {
                moment(next)
            }

            !connection.isOnline() -> {
                getString(R.string.status_when_online)
            }

            updates.settings().isWifiOnly && connection.isMetered() -> {
                getString(R.string.status_when_wifi)
            }

            else -> {
                getString(R.string.status_soon)
            }
        }
    }

    private fun moment(at: Instant): CharSequence =
        DateUtils.getRelativeDateTimeString(
            this,
            at.toEpochMilli(),
            DateUtils.DAY_IN_MILLIS,
            DateUtils.WEEK_IN_MILLIS,
            0,
        )

    private fun confirmTurnOff() {
        AlertDialog
            .Builder(this)
            .setTitle(R.string.off_title)
            .setMessage(R.string.off_text)
            .setPositiveButton(R.string.off_confirm) { _, _ -> updates.turnOff() }
            .setNegativeButton(R.string.off_cancel, null)
            .show()
            .findViewById<TextView>(android.R.id.message)
            .typeface = resources.getFont(R.font.regular)
    }
}
