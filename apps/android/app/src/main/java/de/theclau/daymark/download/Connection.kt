package de.theclau.daymark.download

import android.content.Context
import android.net.ConnectivityManager
import java.net.HttpURLConnection
import java.net.URI

/** What the phone is connected to right now. */
class Connection(
    context: Context,
) {
    private val network = context.getSystemService(ConnectivityManager::class.java)

    fun isOnline(): Boolean = network.activeNetwork != null

    fun isMetered(): Boolean = network.isActiveNetworkMetered
}

fun openConnection(url: String): HttpURLConnection =
    URI(url).toURL().openConnection() as HttpURLConnection

/** What every request has in common. */
fun HttpURLConnection.prepare(userAgent: String) {
    instanceFollowRedirects = false
    useCaches = false
    connectTimeout = TIMEOUT_MS
    readTimeout = TIMEOUT_MS
    // The default one names the phone's model and Android build.
    setRequestProperty("User-Agent", userAgent)
}

private const val TIMEOUT_MS = 10_000
