package de.theclau.daymark.update

import java.time.LocalDate

/** The picture that was last set. [mark] tells whether something else has replaced it since. */
data class ShownPicture(
    val day: LocalDate,
    val hash: String,
    val mark: String,
)
