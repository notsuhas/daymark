package de.theclau.daymark.download

import com.sun.net.httpserver.HttpExchange
import com.sun.net.httpserver.HttpServer
import de.theclau.daymark.link.WallpaperLink
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.URI
import java.time.Duration
import java.time.ZoneId

/** Runs against a real local server. A failure here is what keeps the old wallpaper in place. */
class DownloaderTest {
    @get:Rule
    val folder = TemporaryFolder()

    private val site = "https://wallpaper.example"
    private val server =
        HttpServer.create(InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0)
    private val requests = mutableListOf<String>()
    private var answer: (HttpExchange) -> Unit = {}

    @Before
    fun start() {
        server.createContext("/") {
            requests += it.requestURI.toString()
            it.use(answer)
        }
        server.start()
    }

    @After
    fun stop() = server.stop(0)

    private fun download(
        limit: Duration = Duration.ofSeconds(20),
        into: File = folder.newFile(),
    ): Download {
        val local = "http://127.0.0.1:${server.address.port}"
        val downloader =
            Downloader("test") {
                URI(it.replace(site, local)).toURL().openConnection() as HttpURLConnection
            }
        val link = requireNotNull(WallpaperLink.parse("$site/wallpaper.png?cal=year&tz=UTC"))

        return downloader.download(link, ZoneId.of("UTC"), into, limit)
    }

    private fun HttpExchange.send(
        status: Int,
        body: ByteArray,
    ) {
        sendResponseHeaders(status, if (body.isEmpty()) -1 else body.size.toLong())
        responseBody.write(body)
    }

    @Test
    fun `saves a good picture`() {
        val png = pngOf(1080, 2340)

        answer = { it.send(200, png) }

        val done = download() as Download.Done

        assertEquals(PictureSize(1080, 2340), done.size)
        assertTrue(done.file.readBytes().contentEquals(png))
        assertEquals(64, done.hash.length)
    }

    @Test
    fun `explains refused links`() {
        val expected =
            mapOf(
                400 to Problem.LINK_REFUSED,
                414 to Problem.LINK_REFUSED,
                404 to Problem.LINK_GONE,
                410 to Problem.LINK_GONE,
                429 to Problem.SERVER,
                500 to Problem.SERVER,
            )

        expected.forEach { (status, problem) ->
            answer = { it.send(status, ByteArray(0)) }

            assertEquals("$status", Download.Failed(problem), download())
        }
    }

    @Test
    fun `never follows a redirect to another host`() {
        answer = {
            it.responseHeaders.add("Location", "https://example.com/wallpaper.png")
            it.send(302, ByteArray(0))
        }

        assertEquals(Download.Failed(Problem.SERVER), download())
        assertEquals(1, requests.size)
    }

    @Test
    fun `follows a redirect on the same server and stops a loop`() {
        answer = {
            it.responseHeaders.add("Location", "/p/abc.png")
            it.send(302, ByteArray(0))
        }

        assertEquals(Download.Failed(Problem.SERVER), download())
        assertEquals(listOf("/p/abc.png", "/p/abc.png"), requests.drop(1))
    }

    @Test
    fun `refuses something that isn't a picture`() {
        answer = { it.send(200, "<!doctype html>".toByteArray()) }

        assertEquals(Download.Failed(Problem.BAD_PICTURE), download())
    }

    @Test
    fun `refuses an announced size over the limit without reading it`() {
        answer = { it.sendResponseHeaders(200, Downloader.MAX_BYTES + 1) }

        assertEquals(Download.Failed(Problem.BAD_PICTURE), download())
    }

    @Test
    fun `stops a download with no announced size at the limit`() {
        var sent = 0L

        answer = {
            it.sendResponseHeaders(200, 0)

            val block = ByteArray(1024 * 1024)

            runCatching {
                repeat(100) { _ ->
                    it.responseBody.write(block)
                    sent += block.size
                }
            }
        }

        assertEquals(Download.Failed(Problem.BAD_PICTURE), download())
        assertTrue("sent $sent", sent < Downloader.MAX_BYTES * 2)
    }

    @Test
    fun `gives up on a slow download`() {
        answer = {
            it.sendResponseHeaders(200, 0)
            runCatching {
                repeat(40) { _ ->
                    it.responseBody.write(ByteArray(20_000))
                    it.responseBody.flush()
                    Thread.sleep(50)
                }
            }
        }

        assertEquals(Download.Failed(Problem.UNREACHABLE), download(Duration.ofMillis(300)))
    }

    @Test
    fun `doesn't blame the connection when the phone can't save the picture`() {
        answer = { it.send(200, pngOf(1080, 2340)) }

        assertEquals(Download.Failed(Problem.STORAGE), download(into = folder.newFolder()))
    }

    @Test
    fun `reports a server that isn't there`() {
        server.stop(0)

        assertEquals(Download.Failed(Problem.UNREACHABLE), download())
    }
}
