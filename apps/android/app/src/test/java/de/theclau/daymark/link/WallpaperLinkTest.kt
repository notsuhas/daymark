package de.theclau.daymark.link

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Test
import java.time.ZoneId

class WallpaperLinkTest {
    private val kolkata = ZoneId.of("Asia/Kolkata")

    @Test
    fun `accepts a link on any https server and keeps it as it is`() {
        val accepted =
            listOf(
                "https://daymark.example/wallpaper.png?cal=year&w=1080&h=2340&tz=Asia/Kolkata",
                "https://daymark.example/p/0123456789abcdef0123456789abcdef.png",
                "https://home.example:8443/art/today?size=large&title=Run%20%26%20rest",
            )

        accepted.forEach { assertEquals(it, WallpaperLink.parse(it)?.url) }
    }

    @Test
    fun `refuses what isn't a plain https link`() {
        val refused =
            listOf(
                "",
                "hello",
                "http://daymark.example/wallpaper.png?cal=year",
                "https://daymark.example@other.example/wallpaper.png",
                "https://user:pass@daymark.example/wallpaper.png",
                "https://daymark.example\\@other.example/wallpaper.png",
                "https:///wallpaper.png",
                "file:///data/data/x.png",
                "content://media/1",
                "javascript:alert(1)",
                "https://daymark.example/wallpaper.png?title=" + "a".repeat(5000),
            )

        refused.forEach { assertNull(it, WallpaperLink.parse(it)) }
    }

    @Test
    fun `keeps the key of a saved wallpaper out of its address`() {
        val key = "0123456789abcdef".repeat(2)
        val address = "https://home.example:8443/w/${"f".repeat(32)}.png?tz=Asia%2FKolkata"
        val link = requireNotNull(WallpaperLink.find("Mine: $address#$key."))

        assertEquals(key, link.key)
        assertEquals(address, link.url)
        assertEquals(address, link.requestUrl(kolkata))
        assertEquals("$address#$key", link.withKey)
        assertFalse("$link".contains(key))
        assertNull("Half a key", WallpaperLink.parse("$address#${key.dropLast(1)}"))
        assertNull("No key", WallpaperLink.parse(address)?.key)
        assertNull("Not saved", WallpaperLink.parse("https://home.example/a.png#$key")?.key)
    }

    @Test
    fun `finds a link inside shared text`() {
        val link = WallpaperLink.find("Mine:\nhttps://daymark.example/wallpaper.png?cal=year.")

        assertEquals("https://daymark.example/wallpaper.png?cal=year", link?.url)
        assertNull(WallpaperLink.find("nothing to see at http://daymark.example"))
    }

    @Test
    fun `reads the time zone and ignores one that doesn't exist`() {
        fun zone(value: String) =
            WallpaperLink.parse("https://daymark.example/wallpaper.png?cal=year&tz=$value")?.zone

        assertEquals(kolkata, zone("Asia%2FKolkata"))
        assertEquals(kolkata, zone("Asia/Kolkata"))
        assertNull(zone("Mars/Base"))
    }

    @Test
    fun `adds the phone's zone only to a drawn wallpaper without one`() {
        fun request(link: String) = WallpaperLink.parse(link)?.requestUrl(kolkata)

        assertEquals(
            "https://daymark.example/wallpaper.png?cal=year&tz=Asia%2FKolkata",
            request("https://daymark.example/wallpaper.png?cal=year"),
        )
        listOf(
            "https://daymark.example/wallpaper.png?cal=year&tz=Europe/Paris",
            "https://daymark.example/p/abc.png",
            "https://other.example/art.png?signature=abc",
        ).forEach { assertEquals(it, request(it)) }
    }

    @Test
    fun `never shows a birth date when it ends up in a message`() {
        val link = WallpaperLink.parse("https://daymark.example/wallpaper.png?born=1996-03-14")

        assertFalse("$link ${link?.server}".contains("1996"))
    }

    @Test
    fun `accepts a server the way people type it`() {
        listOf("https://daymark.example", "daymark.example", " https://daymark.example/ ")
            .forEach { assertEquals("https://daymark.example", Server.parse(it)?.address) }
        assertEquals("https://home.example:8443", Server.parse("home.example:8443")?.address)
        listOf("", "http://daymark.example", "https://daymark.example/setup", "a b", "https://")
            .forEach { assertNull(it, Server.parse(it)) }
    }
}
