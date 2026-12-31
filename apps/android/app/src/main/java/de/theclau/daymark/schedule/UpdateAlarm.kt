package de.theclau.daymark.schedule

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import de.theclau.daymark.DaymarkApp
import java.time.Duration

/** Android gives an alarm a few seconds of network in deep sleep. The job covers the rest. */
class UpdateAlarm : BroadcastReceiver() {
    override fun onReceive(
        context: Context,
        intent: Intent,
    ) {
        val pending = goAsync()

        DaymarkApp.updates(context).updateIfDue(TIME_LIMIT, pending::finish)
    }

    private companion object {
        val TIME_LIMIT: Duration = Duration.ofSeconds(25)
    }
}
