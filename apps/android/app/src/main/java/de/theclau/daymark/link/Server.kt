package de.theclau.daymark.link

import java.net.URI
import java.net.URISyntaxException

/** The site where people make wallpapers, as "https://host" with nothing after it. */
@JvmInline
value class Server private constructor(
    val address: String,
) {
    /** A picture any Daymark server can draw, to find out whether this is one. */
    fun sample(): WallpaperLink? =
        WallpaperLink.parse("$address${WallpaperLink.DRAWN_PATH}?cal=year&w=1080&h=2400")

    companion object {
        /** Accepts what people type, with or without "https://" and a slash at the end. */
        fun parse(typed: String): Server? {
            val address = typed.trim()
            val uri =
                try {
                    URI(if ("://" in address) address else "https://$address")
                } catch (_: URISyntaxException) {
                    return null
                }
            val isPlain =
                uri.rawPath in setOf(null, "", "/") &&
                    uri.rawQuery == null &&
                    uri.rawFragment == null
            val link = WallpaperLink.parse(uri.toString())

            return if (isPlain && link != null) Server("https://${link.server}") else null
        }
    }
}
