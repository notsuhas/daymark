package de.theclau.daymark.link

import java.net.URI
import java.net.URISyntaxException
import java.net.URLDecoder
import java.net.URLEncoder
import java.time.DateTimeException
import java.time.ZoneId

/**
 * An https link to a picture, on any server. It can hold a birth date, so [toString] never shows
 * it and nothing may log [url].
 */
class WallpaperLink private constructor(
    /** The host, with a port when there is one. This part is safe to show. */
    val server: String,
    private val path: String,
    private val query: String?,
    /** Opens a saved wallpaper for notes. It belongs in a header and never in an address. */
    val key: String? = null,
) {
    val url: String = "https://$server$path" + query?.let { "?$it" }.orEmpty()

    /** With the key, to save it on this phone or hand it to another screen of the app. */
    val withKey: String
        get() = if (key == null) url else "$url#$key"

    /** The day changes at midnight here. Null means wherever the phone is. */
    val zone: ZoneId? = zoneIn(query)

    /** Without a zone the server guesses one from the connection. The phone knows better. */
    fun requestUrl(phoneZone: ZoneId): String {
        val isDrawn = path.endsWith(DRAWN_PATH) && parameter(query, "cal") != null
        val isNamed = '/' in phoneZone.id

        if (!isDrawn || !isNamed || parameter(query, "tz") != null) return url

        return "$url&tz=" + URLEncoder.encode(phoneZone.id, "UTF-8")
    }

    override fun toString(): String = "WallpaperLink"

    companion object {
        /** Where a Daymark server draws wallpapers. */
        const val DRAWN_PATH = "/wallpaper.png"

        private const val MAX_LENGTH = 4096
        private val SAVED_PATH = Regex("/w/[0-9a-f]{32}\\.png")
        private val KEY = Regex("[0-9a-f]{32}")
        private val WEB_ADDRESS = Regex("https://\\S+", RegexOption.IGNORE_CASE)

        /** Accepts exactly one address, with nothing around it. */
        fun parse(address: String): WallpaperLink? {
            if (address.length > MAX_LENGTH) return null

            val uri =
                try {
                    URI(address)
                } catch (_: URISyntaxException) {
                    return null
                }
            val host = uri.host
            val isWeb = uri.scheme.equals("https", ignoreCase = true)

            if (!isWeb || host == null || uri.rawUserInfo != null) return null

            val server = if (uri.port == -1) host else "$host:${uri.port}"
            val path = uri.rawPath.orEmpty()
            val key = uri.rawFragment?.takeIf { it.isNotEmpty() && SAVED_PATH.matches(path) }

            // Half a key would show the wallpaper and then lose every note.
            if (key != null && !KEY.matches(key)) return null

            return WallpaperLink(server, path, uri.rawQuery, key)
        }

        /** Finds the first link in shared or pasted text. */
        fun find(text: String): WallpaperLink? =
            WEB_ADDRESS
                .findAll(text.take(MAX_LENGTH * 2))
                .firstNotNullOfOrNull { parse(it.value.trimEnd('.', ',', ')', '"', '\'', '>')) }

        /** The time zone of a design, or null if it has none. */
        fun zoneIn(query: String?): ZoneId? =
            try {
                parameter(query, "tz")?.let(ZoneId::of)
            } catch (_: DateTimeException) {
                null
            }

        private fun parameter(
            query: String?,
            name: String,
        ): String? {
            val raw =
                query
                    .orEmpty()
                    .split('&')
                    .firstOrNull { it.startsWith("$name=") }
                    ?: return null

            return try {
                URLDecoder.decode(raw.substringAfter('='), "UTF-8")
            } catch (_: IllegalArgumentException) {
                null
            }
        }
    }
}
