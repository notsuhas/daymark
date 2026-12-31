package de.theclau.daymark.update

import android.os.SystemClock
import java.time.Instant
import java.time.ZoneId

/** The moment of one update, read once so every decision in it agrees. */
data class Attempt(
    val at: Instant,
    val bootedAt: Instant,
    val phoneZone: ZoneId,
) {
    companion object {
        fun now(): Attempt {
            val now = Instant.now()

            return Attempt(
                at = now,
                bootedAt = now.minusMillis(SystemClock.elapsedRealtime()),
                phoneZone = ZoneId.systemDefault(),
            )
        }
    }
}
