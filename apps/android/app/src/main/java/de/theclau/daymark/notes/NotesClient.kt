package de.theclau.daymark.notes

import de.theclau.daymark.download.LimitedCopy
import de.theclau.daymark.download.Problem
import de.theclau.daymark.download.openConnection
import de.theclau.daymark.download.prepare
import de.theclau.daymark.link.WallpaperLink
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.net.HttpURLConnection
import java.time.LocalDate

/**
 * Reads and changes the notes of a saved wallpaper. Redirects are never followed, because they
 * would take the key along. Exceptions can contain an address, so none get out or get logged.
 */
class NotesClient(
    private val userAgent: String,
    private val open: (String) -> HttpURLConnection = ::openConnection,
) {
    sealed interface Reply {
        data class Done(
            val text: String,
        ) : Reply

        data class Failed(
            val problem: Problem,
        ) : Reply
    }

    fun read(link: WallpaperLink): Reply = send(link, "", null)

    fun note(
        link: WallpaperLink,
        day: LocalDate,
        result: DayResult?,
    ): Reply {
        val value = result?.let { "\"${it.word}\"" }

        return send(link, "/days", """{"day":"$day","result":$value}""")
    }

    fun walk(
        link: WallpaperLink,
        day: LocalDate,
        kilometers: Double,
    ): Reply = send(link, "/days", """{"day":"$day","distance":$kilometers}""")

    private fun send(
        link: WallpaperLink,
        path: String,
        body: String?,
    ): Reply {
        val key = link.key ?: return Reply.Failed(Problem.LINK_REFUSED)

        return try {
            val connection = open("https://${link.server}/api/wallpaper$path")

            try {
                connection.prepare(userAgent)
                connection.setRequestProperty("Authorization", "Bearer $key")
                body?.let { connection.put(it) }
                receive(connection)
            } finally {
                connection.disconnect()
            }
        } catch (_: IOException) {
            Reply.Failed(Problem.UNREACHABLE)
        } catch (_: SecurityException) {
            // Some phones let people take network access away from an app.
            Reply.Failed(Problem.UNREACHABLE)
        }
    }

    private fun HttpURLConnection.put(body: String) {
        requestMethod = "PUT"
        doOutput = true
        setRequestProperty("Content-Type", "application/json")
        outputStream.use { it.write(body.toByteArray()) }
    }

    private fun receive(connection: HttpURLConnection): Reply =
        when (connection.responseCode) {
            HttpURLConnection.HTTP_OK -> {
                val text = ByteArrayOutputStream()
                val hash =
                    connection.inputStream.use { LimitedCopy(MAX_BYTES) { false }.copy(it, text) }

                if (hash == null) Reply.Failed(Problem.SERVER) else Reply.Done("$text")
            }

            HttpURLConnection.HTTP_UNAUTHORIZED, HttpURLConnection.HTTP_NOT_FOUND -> {
                Reply.Failed(Problem.LINK_GONE)
            }

            else -> {
                Reply.Failed(Problem.SERVER)
            }
        }

    private companion object {
        /** Eleven years of days, which is all a server keeps, take about 250 KB. */
        const val MAX_BYTES = 1024L * 1024
    }
}
