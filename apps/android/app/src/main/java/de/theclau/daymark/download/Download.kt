package de.theclau.daymark.download

import java.io.File
import java.time.Instant

sealed interface Download {
    /** [madeAt] is the server's clock, which decides the day in the picture. */
    data class Done(
        val file: File,
        val hash: String,
        val size: PictureSize,
        val madeAt: Instant,
    ) : Download

    data class Failed(
        val problem: Problem,
    ) : Download
}
