package de.theclau.daymark.ui

import android.graphics.BitmapFactory
import android.widget.ImageView
import java.io.File
import kotlin.concurrent.thread

/** Loads a picture off the main thread, no larger than the view needs. */
fun ImageView.showPicture(file: File) {
    val wanted = layoutParams.height

    thread {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }

        BitmapFactory.decodeFile(file.path, bounds)

        val options =
            BitmapFactory.Options().apply {
                inSampleSize = (bounds.outHeight / wanted.coerceAtLeast(1)).coerceAtLeast(1)
            }
        val picture = BitmapFactory.decodeFile(file.path, options)

        post { setImageBitmap(picture) }
    }
}

/** Leaves room for the text and buttons under the picture. */
fun ImageView.sizeToScreen() {
    clipToOutline = true
    layoutParams.height = (resources.displayMetrics.heightPixels * SHARE_OF_SCREEN).toInt()
}

private const val SHARE_OF_SCREEN = 0.42
