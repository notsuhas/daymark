package de.theclau.daymark.ui

import android.os.Build
import de.theclau.daymark.R
import de.theclau.daymark.download.Problem

fun Problem.message(): Int =
    when (this) {
        Problem.OFFLINE -> R.string.problem_offline
        Problem.UNREACHABLE -> R.string.problem_unreachable
        Problem.SERVER -> R.string.problem_server
        Problem.LINK_REFUSED -> R.string.problem_link_refused
        Problem.LINK_GONE -> R.string.problem_link_gone
        Problem.BAD_PICTURE -> R.string.problem_bad_picture
        Problem.NOT_ALLOWED -> R.string.problem_not_allowed
        Problem.NOT_SET -> R.string.problem_not_set
        Problem.STORAGE -> R.string.problem_storage
    }

/** Every maker names the setting that stops background work differently. */
fun stoppedAdvice(maker: String = Build.MANUFACTURER): Int =
    when (maker.lowercase()) {
        "samsung" -> R.string.stopped_samsung
        "xiaomi", "redmi", "poco" -> R.string.stopped_xiaomi
        "oneplus", "oppo", "realme" -> R.string.stopped_oneplus
        else -> R.string.stopped_other
    }
