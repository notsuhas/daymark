package de.theclau.daymark.download

import de.theclau.daymark.link.WallpaperLink
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URI
import java.net.URISyntaxException
import java.time.Clock
import java.time.Duration
import java.time.Instant
import java.time.ZoneId

/** Downloads a wallpaper to a file. Exceptions can contain the link, so none get out or get logged. */
class Downloader(
    private val userAgent: String,
    private val clock: Clock = Clock.systemUTC(),
    private val open: (String) -> HttpURLConnection = ::openConnection,
) {
    fun download(
        link: WallpaperLink,
        phoneZone: ZoneId,
        into: File,
        limit: Duration,
    ): Download {
        val deadline = clock.instant() + limit
        var address = link

        try {
            repeat(MAX_REQUESTS) {
                val connection = open(address.requestUrl(phoneZone))

                try {
                    prepare(connection)

                    if (connection.responseCode !in REDIRECTS) {
                        return receive(connection, into, deadline)
                    }

                    address = redirect(address, connection)
                        ?: return Download.Failed(Problem.SERVER)
                } finally {
                    connection.disconnect()
                }
            }
        } catch (_: IOException) {
            return Download.Failed(Problem.UNREACHABLE)
        } catch (_: SecurityException) {
            // Some phones let people take network access away from an app.
            return Download.Failed(Problem.UNREACHABLE)
        }

        return Download.Failed(Problem.SERVER)
    }

    private fun prepare(connection: HttpURLConnection) {
        connection.instanceFollowRedirects = false
        connection.useCaches = false
        connection.connectTimeout = TIMEOUT_MS
        connection.readTimeout = TIMEOUT_MS
        connection.setRequestProperty("Accept", "image/png")
        connection.setRequestProperty("Accept-Encoding", "identity")
        // The default one names the phone's model and Android build.
        connection.setRequestProperty("User-Agent", userAgent)
    }

    private fun redirect(
        from: WallpaperLink,
        connection: HttpURLConnection,
    ): WallpaperLink? {
        val location = connection.getHeaderField("Location") ?: return null

        return try {
            WallpaperLink
                .parse(URI(from.url).resolve(URI(location)).toString())
                ?.takeIf { it.server == from.server }
        } catch (_: URISyntaxException) {
            null
        }
    }

    private fun receive(
        connection: HttpURLConnection,
        into: File,
        deadline: Instant,
    ): Download {
        val problem = problemFor(connection.responseCode)

        if (problem != null) return Download.Failed(problem)
        if (connection.contentLengthLong > MAX_BYTES) return Download.Failed(Problem.BAD_PICTURE)

        val copy = LimitedCopy(MAX_BYTES) { clock.instant() > deadline }
        val hash =
            connection.inputStream.use { input ->
                into.outputStream().use { copy.copy(input, it) }
            }
        val size = into.inputStream().buffered().use(PngCheck::read)

        if (hash == null || size == null) return Download.Failed(Problem.BAD_PICTURE)

        val sentAt = connection.date
        val madeAt = if (sentAt > 0) Instant.ofEpochMilli(sentAt) else clock.instant()

        return Download.Done(into, hash, size, madeAt)
    }

    private fun problemFor(status: Int): Problem? =
        when (status) {
            HttpURLConnection.HTTP_OK -> null
            HttpURLConnection.HTTP_NOT_FOUND, HttpURLConnection.HTTP_GONE -> Problem.LINK_GONE
            HttpURLConnection.HTTP_BAD_REQUEST, HTTP_URI_TOO_LONG -> Problem.LINK_REFUSED
            else -> Problem.SERVER
        }

    companion object {
        /** A photo wallpaper can take up to 24 MB on the server. */
        const val MAX_BYTES = 32L * 1024 * 1024

        private const val MAX_REQUESTS = 3
        private const val TIMEOUT_MS = 10_000
        private const val HTTP_URI_TOO_LONG = 414
        private val REDIRECTS = setOf(301, 302, 303, 307, 308)

        private fun openConnection(url: String): HttpURLConnection =
            URI(url).toURL().openConnection() as HttpURLConnection
    }
}
