package de.theclau.daymark

import android.app.Application
import android.content.Context
import de.theclau.daymark.download.Connection
import de.theclau.daymark.download.Downloader
import de.theclau.daymark.link.Server
import de.theclau.daymark.notes.DistanceReader
import de.theclau.daymark.notes.NoteSync
import de.theclau.daymark.notes.NotesClient
import de.theclau.daymark.schedule.Schedule
import de.theclau.daymark.settings.SettingsStore
import de.theclau.daymark.update.Planner
import de.theclau.daymark.update.Store
import de.theclau.daymark.update.Updater
import de.theclau.daymark.update.Updates
import de.theclau.daymark.wallpaper.Screens
import de.theclau.daymark.widget.DayWidget

/** Puts the parts together once per process. */
class DaymarkApp : Application() {
    private val updates by lazy(::createUpdates)

    private fun createUpdates(): Updates {
        val defaultServer =
            requireNotNull(Server.parse(BuildConfig.SERVER)) {
                "daymark.server in gradle.properties isn't an https address"
            }
        val store = Store(this)
        val settings = SettingsStore(this, defaultServer)
        val planner = Planner(store, settings, Schedule(this))
        val userAgent = "Daymark-Android/${BuildConfig.VERSION_NAME}"
        val distance = DistanceReader(this)
        val notes =
            NoteSync(store, NotesClient(userAgent)) { day, subscription, moment ->
                if (settings.read().isDistanceOn) {
                    distance.kilometers(day, subscription.zone(moment))
                } else {
                    null
                }
            }
        val updater =
            Updater(
                store = store,
                planner = planner,
                screens = Screens(this),
                downloader = Downloader(userAgent),
                connection = Connection(this),
                notes = notes,
                scratch = cacheDir,
            )

        return Updates(store, settings, planner, updater) { DayWidget.show(this) }
    }

    companion object {
        fun updates(context: Context): Updates = (context.applicationContext as DaymarkApp).updates
    }
}
