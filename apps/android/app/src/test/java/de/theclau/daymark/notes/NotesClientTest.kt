package de.theclau.daymark.notes

import com.sun.net.httpserver.HttpServer
import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Before
import org.junit.Test
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.URI
import java.time.LocalDate

/** Runs against a real local server, because the key must never end up in an address. */
class NotesClientTest {
    private val key = "0123456789abcdef".repeat(2)
    private val site = "https://wallpaper.example"
    private val link =
        requireNotNull(WallpaperLink.parse("$site/w/${"f".repeat(32)}.png?tz=UTC#$key"))
    private val day = LocalDate.parse("2027-01-02")
    private val server =
        HttpServer.create(InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0)
    private val requests = mutableListOf<String>()
    private val keys = mutableListOf<String?>()
    private val opened = mutableListOf<String>()
    private var status = 200
    private val client =
        NotesClient("test") {
            opened += it
            URI(it.replace(site, "http://127.0.0.1:${server.address.port}"))
                .toURL()
                .openConnection() as HttpURLConnection
        }

    @Before
    fun start() {
        server.createContext("/") {
            val body = it.requestBody.readBytes().decodeToString()

            requests += "${it.requestMethod} ${it.requestURI} $body".trim()
            keys += it.requestHeaders.getFirst("Authorization")
            it.responseHeaders.add("Location", "/elsewhere")
            it.sendResponseHeaders(status, 2)
            it.responseBody.write("{}".toByteArray())
            it.close()
        }
        server.start()
    }

    @After
    fun stop() = server.stop(0)

    @Test
    fun `sends what the server expects and the key only in the header`() {
        client.read(link)
        client.note(link, day, DayResult.WIN)
        client.note(link, day, null)

        assertEquals(NotesClient.Reply.Done("{}"), client.walk(link, day, 6.2))
        assertEquals(
            listOf(
                "GET /api/wallpaper",
                """PUT /api/wallpaper/days {"day":"2027-01-02","result":"win"}""",
                """PUT /api/wallpaper/days {"day":"2027-01-02","result":null}""",
                """PUT /api/wallpaper/days {"day":"2027-01-02","distance":6.2}""",
            ),
            requests,
        )
        assertEquals(setOf<String?>("Bearer $key"), keys.toSet())
        opened.forEach {
            assertEquals("https", URI(it).scheme)
            assertFalse(it.contains(key))
        }
    }

    @Test
    fun `never takes the key along to another address`() {
        status = 307

        assertEquals(NotesClient.Reply.Failed(Problem.SERVER), client.read(link))
        assertEquals(1, requests.size)
    }

    @Test
    fun `tells a deleted wallpaper from a broken or missing server`() {
        val expected =
            mapOf(
                404 to Problem.LINK_GONE,
                401 to Problem.LINK_GONE,
                409 to Problem.SERVER,
                500 to Problem.SERVER,
            )

        expected.forEach { (code, problem) ->
            status = code

            assertEquals("$code", NotesClient.Reply.Failed(problem), client.note(link, day, null))
        }

        server.stop(0)

        assertEquals(NotesClient.Reply.Failed(Problem.UNREACHABLE), client.read(link))
    }
}
