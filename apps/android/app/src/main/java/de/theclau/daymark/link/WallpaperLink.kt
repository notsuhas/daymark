package de.theclau.daymark.link

import java.net.URI
import java.net.URISyntaxException
import java.net.URLDecoder
import java.net.URLEncoder
import java.time.DateTimeException
import java.time.ZoneId

/**
 * A link this app may download from. It can hold a birth date, so [toString] never shows it and
 * nothing may log [url].
 */
class WallpaperLink private constructor(
    private val path: String,
    private val query: String?,
) {
    val url: String = "https://$HOST$path" + query?.let { "?$it" }.orEmpty()

    /** The day changes at midnight here. Null means wherever the phone is. */
    val zone: ZoneId? = parameter("tz")?.let(::zoneOrNull)

    /** Without a zone the site guesses one from the connection. The phone knows better. */
    fun requestUrl(phoneZone: ZoneId): String {
        val isPhoto = path != DRAWN_PATH
        val isNamed = '/' in phoneZone.id

        if (isPhoto || !isNamed || parameter("tz") != null) return url

        val separator = if (query.isNullOrEmpty()) "?" else "&"

        return url.trimEnd('?') + separator + "tz=" + URLEncoder.encode(phoneZone.id, "UTF-8")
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
        const val HOST = "daymark.theclau.de"

        private const val DRAWN_PATH = "/wallpaper.png"
        private const val MAX_LENGTH = 4096
        private const val HTTPS_PORT = 443
        private val PHOTO_PATH = Regex("/p/[0-9A-Za-z_-]{1,64}\\.png")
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

            val isOurs =
                uri.scheme.equals("https", ignoreCase = true) &&
                    uri.host.equals(HOST, ignoreCase = true) &&
                    uri.rawUserInfo == null &&
                    (uri.port == -1 || uri.port == HTTPS_PORT)
            val path = uri.rawPath.orEmpty()

            if (!isOurs || (path != DRAWN_PATH && !PHOTO_PATH.matches(path))) return null

            return WallpaperLink(path, uri.rawQuery)
        }

        /** Finds the first Daymark link in shared or pasted text. */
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
