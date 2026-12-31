package de.theclau.daymark.download

import java.io.DataInputStream
import java.io.IOException
import java.io.InputStream
import java.util.zip.CRC32

/** Checks a PNG from start to end, so a damaged download never becomes the wallpaper. */
object PngCheck {
    private val SIGNATURE = 0x89504E470D0A1A0Au.toLong()
    private const val HEADER = 0x49484452
    private const val END = 0x49454e44
    private const val HEADER_BYTES = 13
    private const val TYPE_BYTES = 4
    private const val BUFFER_BYTES = 16 * 1024
    private val SANE_SIDE = 200..4096

    /** The picture's size, or null if this isn't a whole PNG of a sensible size. */
    fun read(input: InputStream): PictureSize? {
        val data = DataInputStream(input)

        return try {
            if (data.readLong() != SIGNATURE) return null

            val size = readHeader(data) ?: return null

            var type = HEADER

            while (type != END) type = readChunk(data) ?: return null

            size
        } catch (_: IOException) {
            null
        }
    }

    private fun readHeader(data: DataInputStream): PictureSize? {
        if (data.readInt() != HEADER_BYTES) return null

        val bytes = ByteArray(TYPE_BYTES + HEADER_BYTES).also(data::readFully)
        val fields = DataInputStream(bytes.inputStream())
        val isHeader = fields.readInt() == HEADER
        val size = PictureSize(fields.readInt(), fields.readInt())
        val isIntact = data.readInt() == CRC32().apply { update(bytes) }.value.toInt()
        val isSane = size.width in SANE_SIDE && size.height in SANE_SIDE

        return size.takeIf { isHeader && isIntact && isSane }
    }

    /** Reads past one chunk and returns its type, or null if it is damaged. */
    private fun readChunk(data: DataInputStream): Int? {
        var left = data.readInt()

        if (left < 0) return null

        val type = ByteArray(TYPE_BYTES).also(data::readFully)
        val crc = CRC32().apply { update(type) }
        val buffer = ByteArray(BUFFER_BYTES)

        while (left > 0) {
            val count = minOf(left, buffer.size)

            data.readFully(buffer, 0, count)
            crc.update(buffer, 0, count)
            left -= count
        }

        if (data.readInt() != crc.value.toInt()) return null

        return DataInputStream(type.inputStream()).readInt()
    }
}
