package de.theclau.daymark.download

import java.io.ByteArrayOutputStream
import java.io.DataOutputStream
import java.util.zip.CRC32
import java.util.zip.Deflater

/** Builds small real PNGs for tests. */
fun pngOf(
    width: Int,
    height: Int,
): ByteArray {
    val header = ByteArrayOutputStream()

    DataOutputStream(header).apply {
        writeInt(width)
        writeInt(height)
        write(byteArrayOf(1, 0, 0, 0, 0))
    }

    val pixels = ByteArray((width / 8 + 2) * height)
    val packed = ByteArray(pixels.size + 64)
    val length =
        Deflater().run {
            setInput(pixels)
            finish()
            deflate(packed)
        }
    val png = ByteArrayOutputStream()

    DataOutputStream(png).apply {
        writeLong(0x89504E470D0A1A0Au.toLong())
        writeChunk("IHDR", header.toByteArray())
        writeChunk("IDAT", packed.copyOf(length))
        writeChunk("IEND", ByteArray(0))
    }

    return png.toByteArray()
}

private fun DataOutputStream.writeChunk(
    type: String,
    content: ByteArray,
) {
    val body = type.toByteArray() + content

    writeInt(content.size)
    write(body)
    writeInt(CRC32().apply { update(body) }.value.toInt())
}
