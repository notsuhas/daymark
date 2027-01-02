package de.theclau.daymark

import android.graphics.Bitmap
import android.graphics.Color
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLConnection
import java.net.URLStreamHandler
import java.util.concurrent.CopyOnWriteArrayList

/** A server with one saved wallpaper, inside the test. It needs no network or certificate. */
object FakeSite {
    const val KEY = "0123456789abcdef0123456789abcdef"
    const val LINK = "https://daymark.test/w/fedcba9876543210fedcba9876543210.png#$KEY"

    data class Request(
        val method: String,
        val address: String,
        val authorization: String?,
        val body: String,
    )

    val requests = CopyOnWriteArrayList<Request>()
    val days = JSONObject()

    @Volatile
    var isReachable = true

    /** Answers for its own host only. Java allows this once per process. */
    fun start() {
        isReachable = true
        requests.clear()
        days
            .keys()
            .asSequence()
            .toList()
            .forEach(days::remove)
        isStarted
    }

    private val isStarted by lazy {
        // An address made before the change still reaches the real network.
        val real = URL("https://daymark.test")

        URL.setURLStreamHandlerFactory { protocol ->
            if (protocol != "https") return@setURLStreamHandlerFactory null

            object : URLStreamHandler() {
                override fun openConnection(url: URL): URLConnection =
                    if (url.host == real.host) Answer(url) else URL(real, "$url").openConnection()
            }
        }

        true
    }

    private class Answer(
        address: URL,
    ) : HttpURLConnection(address) {
        private val sent = ByteArrayOutputStream()
        private var key: String? = null
        private val content by lazy(::answer)

        override fun setRequestProperty(
            name: String,
            value: String,
        ) {
            if (name == "Authorization") key = value
        }

        override fun getResponseCode(): Int = content.let { HTTP_OK }

        override fun getHeaderField(name: String): String? = null

        override fun getOutputStream(): OutputStream = sent

        override fun getInputStream(): InputStream = ByteArrayInputStream(content)

        override fun connect() = Unit

        override fun disconnect() = Unit

        override fun usingProxy(): Boolean = false

        private fun answer(): ByteArray {
            if (!isReachable) throw IOException("Unreachable")

            requests += Request(requestMethod, "$url", key, "$sent")

            if (url.path.endsWith(".png")) return picture()
            if (requestMethod == "PUT") note(JSONObject("$sent"))

            return """{"designs":["cal=year&tz=UTC"],"days":$days}""".toByteArray()
        }

        private fun note(change: JSONObject) {
            val day = change.getString("day")
            val noted = days.optJSONObject(day) ?: JSONObject()

            change.keys().asSequence().filter { it != "day" }.forEach {
                if (change.isNull(it)) noted.remove(it) else noted.put(it, change[it])
            }
            days.put(day, noted)
        }
    }

    /** Its color depends on the notes, so a new note means a new picture. */
    private fun picture(): ByteArray {
        val bytes = ByteArrayOutputStream()

        Bitmap.createBitmap(1080, 2400, Bitmap.Config.ARGB_8888).apply {
            eraseColor(Color.BLACK or days.toString().hashCode())
            compress(Bitmap.CompressFormat.PNG, 100, bytes)
        }

        return bytes.toByteArray()
    }
}
