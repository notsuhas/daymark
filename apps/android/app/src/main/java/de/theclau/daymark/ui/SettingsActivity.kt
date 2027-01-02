package de.theclau.daymark.ui

import android.app.Activity
import android.app.TimePickerDialog
import android.os.Bundle
import android.text.format.DateFormat
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.EditText
import android.widget.RadioGroup
import android.widget.Switch
import android.widget.TextView
import de.theclau.daymark.DaymarkApp
import de.theclau.daymark.R
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.Server
import de.theclau.daymark.ui.day.DistanceSwitch
import de.theclau.daymark.update.Updates
import de.theclau.daymark.wallpaper.Target
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.util.Date

class SettingsActivity : Activity() {
    private lateinit var updates: Updates
    private lateinit var server: EditText
    private lateinit var distance: DistanceSwitch

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        updates = DaymarkApp.updates(this)
        setContentView(R.layout.settings)
        findViewById<View>(R.id.settings_back).setOnClickListener { finish() }
        server = findViewById(R.id.settings_server)
        prepareTarget()
        prepareWifi()
        prepareServer()
        prepareTime()
        distance = DistanceSwitch(this, updates)
    }

    /** Distance can also be allowed or forbidden outside the app. */
    override fun onResume() {
        super.onResume()
        distance.show()
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<String>,
        grantResults: IntArray,
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        distance.answered()
    }

    private fun prepareTarget() {
        val choices =
            mapOf(
                R.id.settings_lock to Target.LOCK,
                R.id.settings_home to Target.HOME,
                R.id.settings_both to Target.BOTH,
            )
        val current = updates.settings().target

        findViewById<RadioGroup>(R.id.settings_target).apply {
            check(choices.entries.first { it.value == current }.key)
            setOnCheckedChangeListener { _, id ->
                choices[id]?.let { updates.change(updates.settings().copy(target = it)) }
            }
        }
    }

    private fun prepareWifi() {
        findViewById<Switch>(R.id.settings_wifi).apply {
            isChecked = updates.settings().isWifiOnly
            setOnCheckedChangeListener { _, isOn ->
                updates.change(updates.settings().copy(isWifiOnly = isOn))
            }
        }
    }

    private fun prepareTime() {
        findViewById<View>(R.id.settings_midnight).setOnClickListener { saveTime(null) }
        findViewById<View>(R.id.settings_set_time).setOnClickListener { chooseTime() }
        showTime()
    }

    private fun chooseTime() {
        val shown = updates.settings().updateAt ?: SUGGESTED_TIME
        val dialog =
            TimePickerDialog(
                this,
                { _, hour, minute -> saveTime(LocalTime.of(hour, minute)) },
                shown.hour,
                shown.minute,
                DateFormat.is24HourFormat(this),
            )

        // Canceling keeps the choice that was there.
        dialog.setOnDismissListener { showTime() }
        dialog.show()
    }

    private fun saveTime(time: LocalTime?) {
        updates.change(updates.settings().copy(updateAt = time))
        showTime()
    }

    private fun showTime() {
        val time = updates.settings().updateAt
        val chosen = if (time == null) R.id.settings_midnight else R.id.settings_set_time

        findViewById<RadioGroup>(R.id.settings_time).check(chosen)
        findViewById<TextView>(R.id.settings_set_time).text =
            if (time == null) {
                getText(R.string.settings_set_time)
            } else {
                getString(R.string.settings_set_time_chosen, format(time))
            }
    }

    private fun format(time: LocalTime): String {
        val today = LocalDate.now().atTime(time).atZone(ZoneId.systemDefault())

        return DateFormat.getTimeFormat(this).format(Date.from(today.toInstant()))
    }

    private fun prepareServer() {
        server.setText(updates.settings().server.address)
        server.setOnEditorActionListener { _, action, _ ->
            if (action == EditorInfo.IME_ACTION_DONE) saveServer()

            false
        }
        findViewById<View>(R.id.settings_server_save).setOnClickListener { saveServer() }
        findViewById<View>(R.id.settings_server_reset).setOnClickListener {
            updates.resetServer()
            server.setText(updates.settings().server.address)
            showServerResult(R.string.settings_server_saved)
        }
    }

    private fun saveServer() {
        val typed = Server.parse(server.text.toString())

        if (typed == null) {
            showServerResult(R.string.settings_server_invalid)

            return
        }

        val save = findViewById<View>(R.id.settings_server_save)

        save.isEnabled = false
        showServerResult(R.string.settings_server_checking)
        updates.changeServer(typed) { problem ->
            save.isEnabled = true
            showServerResult(
                when (problem) {
                    null -> R.string.settings_server_saved
                    Problem.OFFLINE -> R.string.settings_server_offline
                    else -> R.string.settings_server_failed
                },
            )

            if (problem == null) server.setText(typed.address)
        }
    }

    private fun showServerResult(message: Int) {
        findViewById<TextView>(R.id.settings_server_result).apply {
            setText(message)
            visibility = View.VISIBLE
        }
    }

    private companion object {
        val SUGGESTED_TIME: LocalTime = LocalTime.of(6, 0)
    }
}
