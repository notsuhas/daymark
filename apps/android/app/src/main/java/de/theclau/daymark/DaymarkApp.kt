package de.theclau.daymark

import android.app.Application
import android.content.Context
import android.net.ConnectivityManager
import de.theclau.daymark.download.Downloader
import de.theclau.daymark.schedule.Schedule
import de.theclau.daymark.update.Store
import de.theclau.daymark.update.Updater
import de.theclau.daymark.update.Updates
import de.theclau.daymark.wallpaper.Screens

/** Puts the parts together once per process. */
class DaymarkApp : Application() {
    private val updates by lazy(::createUpdates)

    private fun createUpdates(): Updates {
        val store = Store(this)
        val schedule = Schedule(this)
        val screens = Screens(this)
        val network = getSystemService(ConnectivityManager::class.java)
        val updater =
            Updater(
                store = store,
                schedule = schedule,
                screens = screens,
                downloader = Downloader("Daymark-Android/${BuildConfig.VERSION_NAME}"),
                scratch = cacheDir,
                isOnline = { network.activeNetwork != null },
            )

        return Updates(store, updater, screens, schedule::cancel)
    }

    companion object {
        fun updates(context: Context): Updates = (context.applicationContext as DaymarkApp).updates
    }
}
