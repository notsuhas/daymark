package de.theclau.daymark.schedule

import android.os.SystemClock
import java.time.Instant
import java.time.LocalTime
import java.time.ZoneId

/** The time and settings of one decision, read once so every part of it agrees. */
data class Moment(
    val at: Instant,
    val bootedAt: Instant,
    val phoneZone: ZoneId,
    val updateAt: LocalTime?,
) {
    companion object {
        fun now(updateAt: LocalTime?): Moment {
            val now = Instant.now()

            return Moment(
                at = now,
                bootedAt = now.minusMillis(SystemClock.elapsedRealtime()),
                phoneZone = ZoneId.systemDefault(),
                updateAt = updateAt,
            )
        }
    }
}
