package de.theclau.daymark.notes

import android.content.Context
import android.content.pm.PackageManager
import android.health.connect.AggregateRecordsRequest
import android.health.connect.AggregateRecordsResponse
import android.health.connect.HealthConnectException
import android.health.connect.HealthConnectManager
import android.health.connect.TimeInstantRangeFilter
import android.health.connect.datatypes.DistanceRecord.DISTANCE_TOTAL
import android.health.connect.datatypes.units.Length
import android.os.Build
import android.os.OutcomeReceiver
import java.time.LocalDate
import java.time.ZoneId
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ExecutionException
import java.util.concurrent.TimeUnit
import java.util.concurrent.TimeoutException
import kotlin.math.roundToInt

/** Reads how far someone moved in a day from Health Connect, which is part of Android 14. */
class DistanceReader(
    private val context: Context,
) {
    val isSupported: Boolean
        get() =
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE &&
                context.getSystemService(HealthConnectManager::class.java) != null

    val isAllowed: Boolean
        get() = isSupported && isGranted(DISTANCE)

    val isAllowedInBackground: Boolean
        get() = isGranted(IN_BACKGROUND)

    /** Only distance, and reading it at night on phones that have a permission for that. */
    val permissions: Array<String>
        get() =
            if (isKnown(IN_BACKGROUND)) {
                arrayOf(DISTANCE, IN_BACKGROUND)
            } else {
                arrayOf(DISTANCE)
            }

    /**
     * Null when it isn't allowed right now, such as at night without the permission for it. This
     * blocks, so call it from the worker thread.
     */
    fun kilometers(
        day: LocalDate,
        zone: ZoneId,
    ): Double? {
        if (!isAllowed) return null

        return try {
            val meters = total(day, zone).get(TIMEOUT_SECONDS, TimeUnit.SECONDS)

            // Ten meters are close enough, and small corrections then need no request.
            ((meters / METERS_PER_STEP).roundToInt() / STEPS_PER_KILOMETER).coerceAtMost(MOST)
        } catch (_: ExecutionException) {
            null
        } catch (_: TimeoutException) {
            null
        } catch (_: SecurityException) {
            null
        }
    }

    private fun total(
        day: LocalDate,
        zone: ZoneId,
    ): CompletableFuture<Double> {
        val meters = CompletableFuture<Double>()

        // Never happens, because nothing is allowed there. Android's checks can't tell.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) return meters

        val range =
            TimeInstantRangeFilter
                .Builder()
                .setStartTime(day.atStartOfDay(zone).toInstant())
                .setEndTime(day.plusDays(1).atStartOfDay(zone).toInstant())
                .build()

        context.getSystemService(HealthConnectManager::class.java).aggregate(
            AggregateRecordsRequest
                .Builder<Length>(range)
                .addAggregationType(DISTANCE_TOTAL)
                .build(),
            Runnable::run,
            object :
                OutcomeReceiver<AggregateRecordsResponse<Length>, HealthConnectException> {
                override fun onResult(response: AggregateRecordsResponse<Length>) {
                    meters.complete(response.get(DISTANCE_TOTAL)?.inMeters ?: 0.0)
                }

                override fun onError(error: HealthConnectException) {
                    meters.completeExceptionally(error)
                }
            },
        )

        return meters
    }

    private fun isGranted(permission: String): Boolean =
        context.checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED

    private fun isKnown(permission: String): Boolean =
        try {
            context.packageManager.getPermissionInfo(permission, 0) != null
        } catch (_: PackageManager.NameNotFoundException) {
            false
        }

    private companion object {
        const val DISTANCE = "android.permission.health.READ_DISTANCE"

        /** Newer than Android 14 itself, which gets it with an update of Health Connect. */
        const val IN_BACKGROUND = "android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND"
        const val TIMEOUT_SECONDS = 20L
        const val METERS_PER_STEP = 10
        const val STEPS_PER_KILOMETER = 100.0

        /** A server refuses more than this for a day. */
        const val MOST = 1000.0
    }
}
