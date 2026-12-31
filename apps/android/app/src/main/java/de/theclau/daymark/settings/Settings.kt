package de.theclau.daymark.settings

import de.theclau.daymark.link.Server
import de.theclau.daymark.wallpaper.Target
import java.time.LocalTime

data class Settings(
    val target: Target,
    /** On the phone's clock. Null means as soon as the day changes. */
    val updateAt: LocalTime?,
    val isWifiOnly: Boolean,
    val server: Server,
)
