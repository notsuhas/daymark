package de.theclau.daymark.notes

import de.theclau.daymark.download.Problem
import de.theclau.daymark.link.WallpaperLink
import de.theclau.daymark.schedule.Moment
import de.theclau.daymark.update.Store
import de.theclau.daymark.update.Subscription
import org.json.JSONException
import org.json.JSONObject
import java.time.DateTimeException
import java.time.LocalDate

/** Sends what the server doesn't have yet, or asks what it has when there is nothing to send. */
class NoteSync(
    private val store: Store,
    private val client: NotesClient,
    /** The kilometers of a day, or null when they can't be read right now. */
    private val walked: (LocalDate, Subscription, Moment) -> Double?,
) {
    /** Null means the server has everything. Links without a key have no notes. */
    fun sync(
        start: Subscription,
        moment: Moment,
    ): Problem? {
        if (start.link.key == null) return null

        val today = start.today(moment)
        val since = today.minusDays(DAYS_KEPT)
        var isNew = false

        for ((day, result) in start.notes.waiting) {
            val problem =
                send(start, since, { client.note(it, day, result) }) { it.sent(day, result) }

            if (problem != null) return problem

            isNew = true
        }

        for (day in listOf(today.minusDays(1), today)) {
            val kilometers = walked(day, start, moment) ?: continue

            if (kilometers == (start.notes.distances[day] ?: 0.0)) continue

            val problem =
                send(start, since, { client.walk(it, day, kilometers) }) {
                    it.walked(day, kilometers)
                }

            if (problem != null) return problem

            isNew = true
        }

        // Only to show what was noted elsewhere, so it doesn't matter when this fails.
        if (!isNew) send(start, since, client::read) { it }

        return null
    }

    private fun send(
        to: Subscription,
        since: LocalDate,
        request: (WallpaperLink) -> NotesClient.Reply,
        edit: (Notes) -> Notes,
    ): Problem? {
        val reply = request(to.link)

        if (reply is NotesClient.Reply.Failed) return reply.problem

        val saved = parse((reply as NotesClient.Reply.Done).text) ?: return Problem.SERVER

        store.change(to.id) {
            it.copy(notes = edit(it.notes).heard(saved, since), designZone = saved.zone)
        }

        return null
    }

    private fun parse(text: String): SavedNotes? =
        try {
            val saved = JSONObject(text)
            val days = saved.getJSONObject("days")
            val results =
                days.keys().asSequence().mapNotNull { day ->
                    DayResult
                        .of(days.getJSONObject(day).optString("result"))
                        ?.let { LocalDate.parse(day) to it }
                }

            SavedNotes(
                results = results.toMap(),
                zone = WallpaperLink.zoneIn(saved.getJSONArray("designs").optString(0)),
            )
        } catch (_: JSONException) {
            null
        } catch (_: DateTimeException) {
            null
        }

    private companion object {
        /** The app shows two days. One more covers a change of time zone. */
        const val DAYS_KEPT = 2L
    }
}
