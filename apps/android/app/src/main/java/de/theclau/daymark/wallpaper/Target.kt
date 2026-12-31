package de.theclau.daymark.wallpaper

import android.app.WallpaperManager

/** Where the wallpaper goes. Names are saved on the phone, so don't rename them. */
enum class Target(
    val flags: Int,
) {
    LOCK(WallpaperManager.FLAG_LOCK),
    HOME(WallpaperManager.FLAG_SYSTEM),
    BOTH(WallpaperManager.FLAG_LOCK or WallpaperManager.FLAG_SYSTEM),
}
