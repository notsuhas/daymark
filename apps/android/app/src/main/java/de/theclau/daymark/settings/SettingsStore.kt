package de.theclau.daymark.settings

import android.annotation.SuppressLint
import android.content.Context
import de.theclau.daymark.link.Server
import de.theclau.daymark.wallpaper.Target
import java.time.LocalTime

/** Keeps the choices people make, also while updates are off. */
class SettingsStore(
    context: Context,
    val defaultServer: Server,
) {
    private val saved = context.getSharedPreferences("settings", Context.MODE_PRIVATE)

    fun read(): Settings =
        Settings(
            target = Target.valueOf(saved.getString("target", null) ?: Target.LOCK.name),
            updateAt = saved.getString("updateAt", null)?.let(LocalTime::parse),
            isWifiOnly = saved.getBoolean("isWifiOnly", false),
            isDistanceOn = saved.getBoolean("isDistanceOn", false),
            server = saved.getString("server", null)?.let(Server::parse) ?: defaultServer,
        )

    /** Commits at once because an update can start in the same moment. */
    @SuppressLint("ApplySharedPref")
    fun write(settings: Settings) {
        saved
            .edit()
            .putString("target", settings.target.name)
            .putString("updateAt", settings.updateAt?.toString())
            .putBoolean("isWifiOnly", settings.isWifiOnly)
            .putBoolean("isDistanceOn", settings.isDistanceOn)
            // Saved only when it was changed, so a new default reaches everyone else.
            .putString(
                "server",
                settings.server.address.takeIf { settings.server != defaultServer },
            ).commit()
    }
}
