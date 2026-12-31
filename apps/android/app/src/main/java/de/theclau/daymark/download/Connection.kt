package de.theclau.daymark.download

import android.content.Context
import android.net.ConnectivityManager

/** What the phone is connected to right now. */
class Connection(
    context: Context,
) {
    private val network = context.getSystemService(ConnectivityManager::class.java)

    fun isOnline(): Boolean = network.activeNetwork != null

    fun isMetered(): Boolean = network.isActiveNetworkMetered
}
