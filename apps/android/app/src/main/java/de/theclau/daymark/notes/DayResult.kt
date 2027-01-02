package de.theclau.daymark.notes

/** How a day went. The words are the server's, and are saved on the phone too. */
enum class DayResult(
    val word: String,
) {
    WIN("win"),
    LOSS("loss"),
    ;

    companion object {
        fun of(word: String): DayResult? = entries.firstOrNull { it.word == word }
    }
}
