package de.theclau.daymark.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.view.View
import android.widget.RemoteViews
import de.theclau.daymark.DaymarkApp
import de.theclau.daymark.R
import de.theclau.daymark.notes.DayResult
import de.theclau.daymark.ui.MainActivity
import java.time.Duration
import java.time.Instant

/** Notes today as a win or a loss from the home screen. Only this app and Android can reach it. */
class DayWidget : AppWidgetProvider() {
    override fun onReceive(
        context: Context,
        intent: Intent,
    ) {
        val result =
            DayResult.of(intent.action.orEmpty()) ?: return super.onReceive(context, intent)
        val updates = DaymarkApp.updates(context)
        val current = updates.current() ?: return

        // The day is the one of the tap. The widget may have been drawn before midnight.
        updates.toggle(current.today(updates.now()), result)
    }

    override fun onUpdate(
        context: Context,
        manager: AppWidgetManager,
        ids: IntArray,
    ) = show(context)

    companion object {
        private val WINDOW = Duration.ofMinutes(10)

        /** Does nothing while there is no widget on a home screen. */
        fun show(context: Context) {
            val manager = AppWidgetManager.getInstance(context) ?: return
            val widget = ComponentName(context, DayWidget::class.java)

            if (manager.getAppWidgetIds(widget).isEmpty()) return

            val updates = DaymarkApp.updates(context)
            val moment = updates.now()
            val current = updates.current()?.takeIf { it.link.key != null }
            val views = RemoteViews(context.packageName, R.layout.widget)

            views
                .setViewVisibility(
                    R.id.widget_day,
                    if (current == null) View.GONE else View.VISIBLE,
                )
            views.setViewVisibility(
                R.id.widget_missing,
                if (current == null) View.VISIBLE else View.GONE,
            )
            views.setOnClickPendingIntent(
                R.id.widget,
                PendingIntent.getActivity(
                    context,
                    0,
                    Intent(context, MainActivity::class.java),
                    PendingIntent.FLAG_IMMUTABLE,
                ),
            )

            if (current != null) {
                val today = current.today(moment)
                val noted = current.notes.on(today)

                views.choice(context, R.id.widget_win, R.id.widget_win_text, DayResult.WIN, noted)
                views
                    .choice(context, R.id.widget_loss, R.id.widget_loss_text, DayResult.LOSS, noted)
                showAgainAt(
                    context,
                    today.plusDays(1).atStartOfDay(current.zone(moment)).toInstant(),
                )
            }

            manager.updateAppWidget(widget, views)
        }

        private fun RemoteViews.choice(
            context: Context,
            id: Int,
            text: Int,
            result: DayResult,
            noted: DayResult?,
        ) {
            val isNoted = result == noted
            val isWin = result == DayResult.WIN
            val dot =
                when {
                    !isNoted -> R.drawable.dot_empty
                    isWin -> R.drawable.dot_win
                    else -> R.drawable.dot_loss
                }
            val name = context.getString(if (isWin) R.string.day_win else R.string.day_loss)

            setTextViewCompoundDrawablesRelative(text, dot, 0, 0, 0)
            setTextColor(text, context.getColor(if (isNoted) R.color.text else R.color.muted))
            setContentDescription(
                id,
                if (isNoted) context.getString(R.string.day_noted, name) else name,
            )
            setOnClickPendingIntent(
                id,
                PendingIntent.getBroadcast(
                    context,
                    0,
                    Intent(context, DayWidget::class.java).setAction(result.word),
                    PendingIntent.FLAG_IMMUTABLE,
                ),
            )
        }

        /** Clears yesterday's note once the phone is used after midnight, without waking it. */
        private fun showAgainAt(
            context: Context,
            midnight: Instant,
        ) {
            context.getSystemService(AlarmManager::class.java).setWindow(
                AlarmManager.RTC,
                midnight.toEpochMilli(),
                WINDOW.toMillis(),
                PendingIntent.getBroadcast(
                    context,
                    0,
                    Intent(context, DayWidget::class.java)
                        .setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
                        .putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, intArrayOf(0)),
                    PendingIntent.FLAG_IMMUTABLE,
                ),
            )
        }
    }
}
