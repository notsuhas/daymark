package de.theclau.daymark.schedule

import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobScheduler
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import java.time.Duration
import java.time.Instant

/**
 * Keeps two wake-ups for the next update. The job waits for a network and survives a reboot. The
 * alarm runs close to midnight while the phone sleeps, when jobs are held back.
 */
class Schedule(
    private val context: Context,
) {
    private val jobs = context.getSystemService(JobScheduler::class.java)
    private val alarms = context.getSystemService(AlarmManager::class.java)

    /** Replaces the running job too, so do this after the work is saved. */
    fun set(
        at: Instant,
        now: Instant,
    ) {
        val wait = Duration.between(now, at).toMillis().coerceAtLeast(0)
        val isUrgent = wait == 0L

        // Android limits how often an app may ask for urgent jobs, and refuses beyond that.
        if (!isUrgent || jobs.schedule(urgentJob()) != JobScheduler.RESULT_SUCCESS) {
            jobs.schedule(job().setMinimumLatency(wait).build())
        }

        if (isUrgent) alarms.cancel(alarmIntent()) else setAlarm(at)
    }

    fun cancel() {
        jobs.cancel(JOB_ID)
        alarms.cancel(alarmIntent())
    }

    private fun job(): JobInfo.Builder =
        JobInfo
            .Builder(JOB_ID, ComponentName(context, UpdateJob::class.java))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setPersisted(true)

    /** Newer versions of Android can hold an ordinary job for hours, waiting for a charger. */
    private fun urgentJob(): JobInfo {
        val job = job()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) job.setExpedited(true)

        return job.build()
    }

    @SuppressLint("MissingPermission")
    private fun setAlarm(at: Instant) {
        val millis = at.toEpochMilli()

        // Exact alarms are free of permissions before Android 12. After it, this one can be up to
        // an hour late, which is fine for a wallpaper.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, millis, alarmIntent())
        } else {
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, millis, alarmIntent())
        }
    }

    private fun alarmIntent(): PendingIntent =
        PendingIntent.getBroadcast(
            context,
            0,
            Intent(context, UpdateAlarm::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )

    private companion object {
        const val JOB_ID = 1
    }
}
