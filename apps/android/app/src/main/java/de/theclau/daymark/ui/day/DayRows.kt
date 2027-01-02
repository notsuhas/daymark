package de.theclau.daymark.ui.day

import android.app.Activity
import android.view.View
import android.widget.CheckBox
import de.theclau.daymark.R
import de.theclau.daymark.notes.DayResult
import de.theclau.daymark.update.Subscription
import de.theclau.daymark.update.Updates
import java.time.LocalDate

/** Win and Loss for today and yesterday. Only saved wallpapers have a place to keep them. */
class DayRows(
    private val activity: Activity,
    private val updates: Updates,
) {
    fun show(subscription: Subscription) {
        val isSaved = subscription.link.key != null
        val today = subscription.today(updates.now())
        val yesterday = today.minusDays(1)
        val isNoted = listOf(today, yesterday).any { subscription.notes.on(it) != null }

        setVisible(R.id.status_days, isSaved)
        setVisible(R.id.status_clear, isNoted)
        connect(R.id.today_win, subscription, today, DayResult.WIN)
        connect(R.id.today_loss, subscription, today, DayResult.LOSS)
        connect(R.id.yesterday_win, subscription, yesterday, DayResult.WIN)
        connect(R.id.yesterday_loss, subscription, yesterday, DayResult.LOSS)
    }

    private fun connect(
        id: Int,
        subscription: Subscription,
        day: LocalDate,
        result: DayResult,
    ) {
        activity.findViewById<CheckBox>(id).apply {
            isChecked = subscription.notes.on(day) == result
            setOnClickListener {
                updates.toggle(day, result)
                updates.sendNotes()
            }
        }
    }

    private fun setVisible(
        id: Int,
        isVisible: Boolean,
    ) {
        activity.findViewById<View>(id).visibility = if (isVisible) View.VISIBLE else View.GONE
    }
}
