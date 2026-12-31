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
) {
    val url: String = "https://$server$path" + query?.let { "?$it" }.orEmpty()

    /** The day changes at midnight here. Null means wherever the phone is. */
    val zone: ZoneId? = parameter("tz")?.let(::zoneOrNull)

    /** Without a zone the server guesses one from the connection. The phone knows better. */
    fun requestUrl(phoneZone: ZoneId): String {
        val isDrawn = path.endsWith(DRAWN_PATH) && parameter("cal") != null
        val isNamed = '/' in phoneZone.id

        if (!isDrawn || !isNamed || parameter("tz") != null) return url

        return "$url&tz=" + URLEncoder.encode(phoneZone.id, "UTF-8")
    }

    override fun toString(): String = "WallpaperLink"

    private fun parameter(name: String): String? {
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

    companion object {
        /** Where a Daymark server draws wallpapers. */
        const val DRAWN_PATH = "/wallpaper.png"

        private const val MAX_LENGTH = 4096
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

            return WallpaperLink(server, uri.rawPath.orEmpty(), uri.rawQuery)
        }

        /** Finds the first link in shared or pasted text. */
        fun find(text: String): WallpaperLink? =
            WEB_ADDRESS
                .findAll(text.take(MAX_LENGTH * 2))
                .firstNotNullOfOrNull { parse(it.value.trimEnd('.', ',', ')', '"', '\'', '>')) }

        private fun zoneOrNull(id: String): ZoneId? =
            try {
                ZoneId.of(id)
            } catch (_: DateTimeException) {
                null
            }
    }
}
