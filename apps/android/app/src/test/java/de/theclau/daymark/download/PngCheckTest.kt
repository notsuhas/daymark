package de.theclau.daymark.download

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class PngCheckTest {
    private val png = pngOf(1080, 2340)

    private fun check(bytes: ByteArray) = PngCheck.read(bytes.inputStream())

    @Test
    fun `reads the size of a whole picture`() {
        assertEquals(PictureSize(1080, 2340), check(png))
    }

    @Test
    fun `refuses a picture that stops early`() {
        assertNull(check(png.copyOf(png.size - 1)))
        assertNull(check(png.copyOf(40)))
        assertNull(check(ByteArray(0)))
    }

    @Test
    fun `refuses a damaged picture`() {
        val damaged = png.clone().also { it[50] = (it[50] + 1).toByte() }

        assertNull(check(damaged))
    }

    @Test
    fun `refuses other files and silly sizes`() {
        assertNull(check("<!doctype html><html></html>".toByteArray()))
        assertNull(check(pngOf(1, 1)))
        assertNull(check(pngOf(20_000, 300)))
    }
}
