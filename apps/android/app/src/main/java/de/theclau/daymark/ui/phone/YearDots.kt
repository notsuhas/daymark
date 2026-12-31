package de.theclau.daymark.ui.phone

import android.content.Context
import android.graphics.Canvas
import android.graphics.ColorFilter
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.drawable.Drawable
import de.theclau.daymark.R
import java.time.LocalDate
import kotlin.math.min

/** This year as dots, to show what a wallpaper looks like before there is one. */
class YearDots(
    context: Context,
    private val today: LocalDate,
) : Drawable() {
    private val ground = context.getColor(R.color.icon_background)
    private val lived = paint(context, R.color.sample_lived)
    private val now = paint(context, R.color.accent)
    private val ahead = paint(context, R.color.sample_ahead)

    override fun draw(canvas: Canvas) {
        val rows = (today.lengthOfYear() + COLUMNS - 1) / COLUMNS
        val step = min(bounds.width() * WIDTH / COLUMNS, bounds.height() * HEIGHT / rows)
        val left = bounds.exactCenterX() - step * COLUMNS / 2
        val top = bounds.top + bounds.height() * TOP

        canvas.drawColor(ground)

        for (day in 1..today.lengthOfYear()) {
            val column = (day - 1) % COLUMNS
            val row = (day - 1) / COLUMNS
            val paint =
                when {
                    day < today.dayOfYear -> lived
                    day == today.dayOfYear -> now
                    else -> ahead
                }

            canvas.drawCircle(
                left + (column + 0.5f) * step,
                top + (row + 0.5f) * step,
                step * RADIUS,
                paint,
            )
        }
    }

    override fun setAlpha(alpha: Int) = Unit

    override fun setColorFilter(filter: ColorFilter?) = Unit

    @Deprecated("Android asks for it anyway")
    override fun getOpacity(): Int = PixelFormat.OPAQUE

    private fun paint(
        context: Context,
        color: Int,
    ) = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = context.getColor(color) }

    private companion object {
        const val COLUMNS = 15
        const val WIDTH = 0.76f
        const val HEIGHT = 0.56f
        const val TOP = 0.3f
        const val RADIUS = 0.35f
    }
}
