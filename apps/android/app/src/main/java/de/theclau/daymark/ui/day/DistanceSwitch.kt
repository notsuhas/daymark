package de.theclau.daymark.ui.day

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.os.Build
import android.view.View
import android.widget.Switch
import android.widget.TextView
import de.theclau.daymark.R
import de.theclau.daymark.notes.DistanceReader
import de.theclau.daymark.ui.openAppSettings
import de.theclau.daymark.update.Updates

/** Turns distance on, which needs a permission. Hidden on phones without Health Connect. */
class DistanceSwitch(
    private val activity: Activity,
    private val updates: Updates,
) {
    private val reader = DistanceReader(activity)
    private val switch = activity.findViewById<Switch>(R.id.settings_distance)
    private var wasDenied = false

    private val isOn: Boolean
        get() = updates.settings().isDistanceOn && reader.isAllowed

    init {
        if (reader.isSupported) {
            switch.setOnClickListener { turn(switch.isChecked) }
            activity.findViewById<View>(R.id.settings_distance_allow).setOnClickListener {
                openHealthConnect()
            }
        }
    }

    fun show() {
        val isAskedAbout =
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
                activity.intent.action == Intent.ACTION_VIEW_PERMISSION_USAGE
        val isSaved = updates.current()?.link?.key != null

        // Only a saved wallpaper has a place for distances.
        setVisible(R.id.settings_distance_part, reader.isSupported && (isSaved || isAskedAbout))

        if (!reader.isSupported) return

        val isDenied = wasDenied && !reader.isAllowed
        val note =
            when {
                isDenied -> R.string.settings_distance_denied
                isOn && !reader.isAllowedInBackground -> R.string.settings_distance_open_app
                else -> null
            }

        switch.isChecked = isOn
        activity.findViewById<TextView>(R.id.settings_distance_note).apply {
            visibility = if (note == null) View.GONE else View.VISIBLE
            note?.let(::setText)
        }
        setVisible(R.id.settings_distance_allow, isDenied)
    }

    /** Someone answered the question from [turn]. */
    fun answered() {
        wasDenied = !reader.isAllowed
        save(reader.isAllowed)
    }

    private fun turn(wanted: Boolean) {
        if (wanted && !reader.isAllowed) {
            activity.requestPermissions(reader.permissions, 0)
        } else {
            save(wanted)
        }
    }

    private fun save(isOn: Boolean) {
        updates.change(updates.settings().copy(isDistanceOn = isOn))
        updates.refreshNotes()
        show()
    }

    /** Android keeps the page for one app to itself, so this opens the first page. */
    private fun openHealthConnect() {
        try {
            activity.startActivity(Intent(HEALTH_CONNECT))
        } catch (_: ActivityNotFoundException) {
            activity.openAppSettings()
        }
    }

    private fun setVisible(
        id: Int,
        isVisible: Boolean,
    ) {
        activity.findViewById<View>(id).visibility = if (isVisible) View.VISIBLE else View.GONE
    }

    private companion object {
        const val HEALTH_CONNECT = "android.health.connect.action.HEALTH_HOME_SETTINGS"
    }
}
