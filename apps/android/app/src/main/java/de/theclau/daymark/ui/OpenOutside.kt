package de.theclau.daymark.ui

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import de.theclau.daymark.link.WallpaperLink

fun Activity.openSite(onMissing: () -> Unit) {
    val site = Uri.fromParts("https", "//${WallpaperLink.HOST}/", null)

    try {
        startActivity(Intent(Intent.ACTION_VIEW, site).addCategory(Intent.CATEGORY_BROWSABLE))
    } catch (_: ActivityNotFoundException) {
        onMissing()
    }
}

fun Activity.openAppSettings() {
    startActivity(
        Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.fromParts("package", packageName, null),
        ),
    )
}
