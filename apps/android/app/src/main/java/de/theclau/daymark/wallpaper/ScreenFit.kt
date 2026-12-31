package de.theclau.daymark.wallpaper

import de.theclau.daymark.download.PictureSize
import kotlin.math.abs
import kotlin.math.roundToInt

/** Works out how a picture sits on a screen without losing any of it. */
object ScreenFit {
    /** Android trims a picture of a slightly different shape. This much isn't visible. */
    private const val TOLERANCE = 0.01

    data class Placement(
        val left: Int,
        val top: Int,
        val width: Int,
        val height: Int,
    )

    fun isSameShape(
        picture: PictureSize,
        screen: PictureSize,
    ): Boolean {
        val pictureShape = picture.width.toDouble() / picture.height
        val screenShape = screen.width.toDouble() / screen.height

        return abs(pictureShape / screenShape - 1) <= TOLERANCE
    }

    /** The largest centered copy of [picture] that fits inside [screen]. */
    fun place(
        picture: PictureSize,
        screen: PictureSize,
    ): Placement {
        val scale =
            minOf(
                screen.width.toDouble() / picture.width,
                screen.height.toDouble() / picture.height,
            )
        val width = (picture.width * scale).roundToInt()
        val height = (picture.height * scale).roundToInt()

        return Placement((screen.width - width) / 2, (screen.height - height) / 2, width, height)
    }
}
