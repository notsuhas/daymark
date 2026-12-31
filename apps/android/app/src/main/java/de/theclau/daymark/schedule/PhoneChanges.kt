package de.theclau.daymark.schedule

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import de.theclau.daymark.DaymarkApp

/** Works out the next update again after a restart, an app update or a change of time or zone. */
class PhoneChanges : BroadcastReceiver() {
    override fun onReceive(
        context: Context,
        intent: Intent,
    ) {
        if (intent.action in HANDLED) DaymarkApp.updates(context).reschedule()
    }

    private companion object {
        val HANDLED =
            setOf(
                Intent.ACTION_BOOT_COMPLETED,
                Intent.ACTION_MY_PACKAGE_REPLACED,
                Intent.ACTION_TIMEZONE_CHANGED,
                Intent.ACTION_TIME_CHANGED,
            )
    }
}
