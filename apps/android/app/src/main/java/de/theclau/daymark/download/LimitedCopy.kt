package de.theclau.daymark.download

import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.security.MessageDigest

/** Copies a download, giving up when it is too large or too slow. */
class LimitedCopy(
    private val maxBytes: Long,
    private val isOutOfTime: () -> Boolean,
) {
    /** The SHA-256 of what was copied, or null if it was too large. */
    fun copy(
        input: InputStream,
        output: OutputStream,
    ): String? {
        val digest = MessageDigest.getInstance("SHA-256")
        val buffer = ByteArray(BUFFER_BYTES)
        var total = 0L

        while (true) {
            val count = input.read(buffer)

            if (count < 0) break

            total += count

            if (total > maxBytes) return null
            if (isOutOfTime()) throw IOException("Out of time")

            digest.update(buffer, 0, count)
            output.write(buffer, 0, count)
        }

        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    private companion object {
        const val BUFFER_BYTES = 16 * 1024
    }
}
