package de.theclau.daymark.schedule

import android.app.job.JobParameters
import android.app.job.JobService
import de.theclau.daymark.DaymarkApp

class UpdateJob : JobService() {
    override fun onStartJob(params: JobParameters): Boolean {
        DaymarkApp.updates(this).updateIfDue { jobFinished(params, false) }

        return true
    }

    /** The system asks for the job back when the network drops. It runs again later. */
    override fun onStopJob(params: JobParameters): Boolean = true
}
