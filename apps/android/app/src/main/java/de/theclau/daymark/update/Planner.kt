package de.theclau.daymark.update

import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.schedule.Schedule
import de.theclau.daymark.settings.Settings
import de.theclau.daymark.settings.SettingsStore
import java.time.Instant

/** Plans the next update from what is saved and what people chose. */
class Planner(
    private val store: Store,
    private val settings: SettingsStore,
    private val schedule: Schedule,
) {
    fun settings(): Settings = settings.read()

    fun now(): Moment = Moment.now(settings().updateAt)

    /** Android let the app run, for whatever reason. */
    fun wake() {
        store.read()?.let { store.replace(it.awake(now())) }
        plan()
    }

    fun plan() {
        val subscription = store.read() ?: return schedule.cancel()

        schedule.set(subscription.nextRun(now()), Instant.now(), settings().isWifiOnly)
    }
}
