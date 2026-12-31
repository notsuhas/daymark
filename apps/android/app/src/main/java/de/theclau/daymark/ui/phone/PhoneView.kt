package de.theclau.daymark.ui.phone

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Outline
import android.graphics.Paint
import android.graphics.SweepGradient
import android.graphics.drawable.Drawable
import android.hardware.display.DisplayManager
import android.text.format.DateFormat
import android.util.AttributeSet
import android.util.TypedValue
import android.view.Display
import android.view.Gravity
import android.view.View
import android.view.ViewOutlineProvider
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextClock
import de.theclau.daymark.R
import java.io.File
import java.util.Locale
import kotlin.concurrent.thread
import kotlin.math.max
import kotlin.math.min

/** A phone with a wallpaper and a clock on it, like the site's. Sizes are shares of its width. */
class PhoneView(
    context: Context,
    attributes: AttributeSet,
) : FrameLayout(context, attributes) {
    /** The home screen has no clock like this. */
    var hasClock: Boolean
        get() = clock.visibility == VISIBLE
        set(isShown) {
            clock.visibility = if (isShown) VISIBLE else GONE
        }

    /** The whole screen, including the parts that Android's own bars cover. */
    private val screen =
        context
            .getSystemService(DisplayManager::class.java)
            .getDisplay(Display.DEFAULT_DISPLAY)
            .mode
    private val shape =
        min(screen.physicalWidth, screen.physicalHeight).toFloat() /
            max(screen.physicalWidth, screen.physicalHeight)
    private val tall =
        resources.displayMetrics.run { max(widthPixels, heightPixels) * SHARE_OF_SCREEN }.toInt()
    private val wide = (tall * shape / (1 - 2 * BEZEL * (1 - shape))).toInt()
    private val metal = Paint(Paint.ANTI_ALIAS_FLAG)
    private val glass = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.BLACK }
    private val picture = ImageView(context)
    private val clock = LinearLayout(context)

    init {
        val bezel = (wide * BEZEL).toInt()

        setPadding(bezel, bezel, bezel, bezel)
        setWillNotDraw(false)
        metal.shader = SweepGradient(wide / 2f, tall / 2f, METAL, null)
        picture.importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO
        picture.clipToOutline = true
        picture.outlineProvider = roundedBy(wide * (CORNER - BEZEL))
        addView(picture, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
        addClock()
    }

    fun show(drawable: Drawable) = picture.setImageDrawable(drawable)

    /** Loads a picture off the main thread, no larger than the view needs. */
    fun show(file: File) {
        thread {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }

            BitmapFactory.decodeFile(file.path, bounds)

            val options =
                BitmapFactory.Options().apply {
                    inSampleSize = (bounds.outHeight / tall).coerceAtLeast(1)
                }
            val loaded = BitmapFactory.decodeFile(file.path, options)

            post {
                picture.setImageBitmap(loaded)
                // The wallpaper itself fills the rest of a different screen the same way.
                loaded?.let { picture.setBackgroundColor(it.getPixel(0, 0)) }
            }
        }
    }

    fun clear() {
        picture.setImageDrawable(null)
        picture.background = null
    }

    override fun onMeasure(
        widthMeasureSpec: Int,
        heightMeasureSpec: Int,
    ) = super.onMeasure(
        MeasureSpec.makeMeasureSpec(wide, MeasureSpec.EXACTLY),
        MeasureSpec.makeMeasureSpec(tall, MeasureSpec.EXACTLY),
    )

    override fun onDraw(canvas: Canvas) {
        val ring = wide * RING
        val corner = wide * CORNER

        canvas.drawRoundRect(0f, 0f, wide.toFloat(), tall.toFloat(), corner, corner, metal)
        canvas.drawRoundRect(
            ring,
            ring,
            wide - ring,
            tall - ring,
            corner - ring,
            corner - ring,
            glass,
        )
    }

    private fun addClock() {
        val day = DateFormat.getBestDateTimePattern(Locale.getDefault(), "EEEdMMM")

        clock.orientation = LinearLayout.VERTICAL
        clock.importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
        clock.addView(line(day, day, DAY_SIZE))
        clock.addView(line("h:mm", "HH:mm", TIME_SIZE))
        addView(
            clock,
            LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT).apply {
                topMargin = (tall * CLOCK_TOP).toInt()
            },
        )
    }

    private fun line(
        twelve: String,
        twentyFour: String,
        size: Float,
    ) = TextClock(context).apply {
        format12Hour = twelve
        format24Hour = twentyFour
        gravity = Gravity.CENTER
        includeFontPadding = false
        // It's part of the picture, so it doesn't grow with the phone's text size.
        setTextSize(TypedValue.COMPLEX_UNIT_PX, min(wide.toFloat(), tall * SLIM) * size)
        setTextColor(context.getColor(R.color.text))
        typeface = resources.getFont(R.font.semibold)
    }

    private fun roundedBy(radius: Float) =
        object : ViewOutlineProvider() {
            override fun getOutline(
                view: View,
                outline: Outline,
            ) = outline.setRoundRect(0, 0, view.width, view.height, radius)
        }

    private companion object {
        /** Leaves room for the text and buttons under the phone. */
        const val SHARE_OF_SCREEN = 0.42f
        const val BEZEL = 0.035f
        const val RING = 0.0085f
        const val CORNER = 0.135f
        const val CLOCK_TOP = 0.1f

        /** Wider screens keep the clock of a slim one, so it stays above the marks. */
        const val SLIM = 0.46f
        const val DAY_SIZE = 0.062f
        const val TIME_SIZE = 0.25f

        /** The light on the site's phone, from the right side around to it again. */
        val METAL =
            longArrayOf(0xFF74787F, 0xFF5D6067, 0xFFAEB2B9, 0xFF93979F, 0xFFF1F3F6, 0xFF74787F)
                .map { it.toInt() }
                .toIntArray()
    }
}
