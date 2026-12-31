package de.theclau.daymark.schedule

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import de.theclau.daymark.DaymarkApp

/**
 * Starts the job, which Android allows for a few seconds after an alarm even in deep sleep. A
 * download right here would fail, because the network opens a moment later than the alarm.
 */
class UpdateAlarm : BroadcastReceiver() {
    override fun onReceive(
        context: Context,
        intent: Intent,
    ) {
        DaymarkApp.updates(context).wake()
    }
}
