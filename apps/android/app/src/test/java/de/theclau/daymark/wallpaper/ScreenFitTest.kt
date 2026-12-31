package de.theclau.daymark.wallpaper

import de.theclau.daymark.download.PictureSize
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ScreenFitTest {
    private val picture = PictureSize(1080, 2340)

    @Test
    fun `sends the same shape as it is`() {
        assertTrue(ScreenFit.isSameShape(picture, PictureSize(1440, 3120)))
        assertTrue(ScreenFit.isSameShape(picture, PictureSize(1080, 2340)))
        assertFalse(ScreenFit.isSameShape(picture, PictureSize(1080, 2400)))
    }

    @Test
    fun `keeps the whole picture on another shape`() {
        assertEquals(
            ScreenFit.Placement(0, 30, 1080, 2340),
            ScreenFit.place(picture, PictureSize(1080, 2400)),
        )
        assertEquals(
            ScreenFit.Placement(97, 0, 886, 1920),
            ScreenFit.place(picture, PictureSize(1080, 1920)),
        )
    }
}
