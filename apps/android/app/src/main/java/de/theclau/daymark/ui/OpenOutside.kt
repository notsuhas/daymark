package de.theclau.daymark.ui

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import de.theclau.daymark.link.Server

fun Activity.openSite(
    server: Server,
    onMissing: () -> Unit,
) {
    try {
        startActivity(
            Intent(Intent.ACTION_VIEW, Uri.parse(server.address))
                .addCategory(Intent.CATEGORY_BROWSABLE),
        )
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
