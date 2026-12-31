package de.theclau.daymark.wallpaper

import android.app.WallpaperManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Rect
import android.hardware.display.DisplayManager
import android.view.Display
import de.theclau.daymark.download.PictureSize
import de.theclau.daymark.download.Problem
import java.io.File
import java.io.IOException

/** Puts pictures on the lock and home screens. */
class Screens(
    context: Context,
) {
    private val wallpapers = WallpaperManager.getInstance(context)
    private val displays = context.getSystemService(DisplayManager::class.java)

    fun fits(picture: PictureSize): Boolean = ScreenFit.isSameShape(picture, screenSize())

    /** Changes when anything replaces the wallpaper, so an unchanged mark means ours is showing. */
    fun mark(target: Target): String {
        val lock = wallpapers.getWallpaperId(WallpaperManager.FLAG_LOCK)

        if (target == Target.LOCK) return "$lock"

        return "$lock/${wallpapers.getWallpaperId(WallpaperManager.FLAG_SYSTEM)}"
    }

    /** Null means it worked. The old wallpaper stays when it didn't. */
    fun show(
        file: File,
        size: PictureSize,
        target: Target,
    ): Problem? {
        val isAllowed = wallpapers.isWallpaperSupported && wallpapers.isSetWallpaperAllowed

        if (!isAllowed) return Problem.NOT_ALLOWED

        return try {
            val id = if (fits(size)) send(file, target) else sendFramed(file, target)

            if (id == 0) Problem.NOT_SET else null
        } catch (_: IOException) {
            Problem.NOT_SET
        } catch (_: SecurityException) {
            Problem.NOT_ALLOWED
        }
    }

    private fun send(
        file: File,
        target: Target,
    ): Int = file.inputStream().use { wallpapers.setStream(it, null, false, flags(target)) }

    private fun sendFramed(
        file: File,
        target: Target,
    ): Int {
        val picture = BitmapFactory.decodeFile(file.path) ?: return 0

        return wallpapers.setBitmap(frame(picture, screenSize()), null, false, flags(target))
    }

    /** Fills the space around the picture with the color of its corner. */
    private fun frame(
        picture: Bitmap,
        screen: PictureSize,
    ): Bitmap {
        val framed = Bitmap.createBitmap(screen.width, screen.height, Bitmap.Config.ARGB_8888)
        val place = ScreenFit.place(PictureSize(picture.width, picture.height), screen)
        val bounds =
            Rect(place.left, place.top, place.left + place.width, place.top + place.height)

        Canvas(framed).apply {
            drawColor(picture.getPixel(0, 0))
            drawBitmap(picture, null, bounds, Paint(Paint.FILTER_BITMAP_FLAG))
        }

        return framed
    }

    /** The whole screen, held upright. */
    private fun screenSize(): PictureSize {
        val mode = displays.getDisplay(Display.DEFAULT_DISPLAY).mode

        return PictureSize(
            minOf(mode.physicalWidth, mode.physicalHeight),
            maxOf(mode.physicalWidth, mode.physicalHeight),
        )
    }

    private fun flags(target: Target): Int =
        when (target) {
            Target.LOCK -> WallpaperManager.FLAG_LOCK
            Target.LOCK_AND_HOME -> WallpaperManager.FLAG_LOCK or WallpaperManager.FLAG_SYSTEM
        }
}
