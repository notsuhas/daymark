package de.theclau.daymark.link

import android.content.Intent

/** Reads a link from the site's button, a verified web link or text shared to the app. */
object IncomingLink {
    const val SCHEME = "daymark"
    private const val PARAMETER = "link"

    fun from(intent: Intent): WallpaperLink? =
        when (intent.action) {
            Intent.ACTION_SEND -> {
                intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.let {
                    WallpaperLink.find(it.toString())
                }
            }

            Intent.ACTION_VIEW -> {
                fromAddress(intent)
            }

            else -> {
                null
            }
        }

    private fun fromAddress(intent: Intent): WallpaperLink? {
        val address = intent.data ?: return null

        if (address.scheme != SCHEME) return WallpaperLink.parse(address.toString())
        if (!address.isHierarchical) return null

        return address.getQueryParameter(PARAMETER)?.let(WallpaperLink::parse)
    }
}
