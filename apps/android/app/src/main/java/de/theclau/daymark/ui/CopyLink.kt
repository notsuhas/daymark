package de.theclau.daymark.ui

import android.app.Activity
import android.content.ClipData
import android.content.ClipDescription
import android.content.ClipboardManager
import android.os.Build
import android.os.PersistableBundle
import android.widget.Toast
import de.theclau.daymark.R
import de.theclau.daymark.link.WallpaperLink

/** Copies the link without its key, so its design can be changed on the site. */
fun Activity.copyLink(link: WallpaperLink) {
    val clip = ClipData.newPlainText(getString(R.string.app_name), link.url)
    val confirmsCopies = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU

    // Android shows what was copied. The link can hold a birth date, so that has to stay hidden.
    if (confirmsCopies) {
        clip.description.extras =
            PersistableBundle().apply { putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true) }
    }

    getSystemService(ClipboardManager::class.java).setPrimaryClip(clip)

    if (!confirmsCopies) Toast.makeText(this, R.string.status_copied, Toast.LENGTH_SHORT).show()
}
