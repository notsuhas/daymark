package de.theclau.daymark.link

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test
import java.time.ZoneId

class WallpaperLinkTest {
    private val site = "https://daymark.theclau.de"
    private val kolkata = ZoneId.of("Asia/Kolkata")

    @Test
    fun `accepts drawn and photo wallpapers`() {
        val accepted =
            listOf(
                "$site/wallpaper.png?cal=year&w=1080&h=2340&tz=Asia/Kolkata&mark=dot",
                "$site/p/0123456789abcdef0123456789abcdef.png",
                "HTTPS://DAYMARK.theclau.de:443/wallpaper.png?cal=year",
            )

        accepted.forEach { assertNotNull(it, WallpaperLink.parse(it)) }
    }

    @Test
    fun `refuses everything else`() {
        val refused =
            listOf(
                "",
                "hello",
                "http://daymark.theclau.de/wallpaper.png?cal=year",
                "https://daymark.theclau.de.example.com/wallpaper.png",
                "https://example.com/wallpaper.png",
                "https://example.com#@daymark.theclau.de/wallpaper.png",
                "https://daymark.theclau.de@example.com/wallpaper.png",
                "https://user:pass@daymark.theclau.de/wallpaper.png",
                "https://daymark.theclau.de\\@example.com/wallpaper.png",
                "https://daymark.theclau.de:8443/wallpaper.png",
                "https://sub.daymark.theclau.de/wallpaper.png",
                "$site/",
                "$site/wallpaper.png/",
                "$site/wallpaper.png/../api/photos",
                "$site/p/../wallpaper.png",
                "$site/p/a/b.png",
                "$site/p/%2e%2e.png",
                "$site/p/.png",
                "$site/p/abc.jpg",
                "file:///data/data/de.theclau.daymark/x.png",
                "javascript:alert(1)",
                "$site/wallpaper.png?title=" + "a".repeat(5000),
            )

        refused.forEach { assertNull(it, WallpaperLink.parse(it)) }
    }

    @Test
    fun `finds a link inside shared text`() {
        val link = WallpaperLink.find("My wallpaper:\n$site/wallpaper.png?cal=year&mark=dot.")

        assertEquals("$site/wallpaper.png?cal=year&mark=dot", link?.url)
        assertNull(WallpaperLink.find("See https://example.com/wallpaper.png"))
    }

    @Test
    fun `reads the time zone`() {
        assertEquals(kolkata, WallpaperLink.parse("$site/wallpaper.png?tz=Asia%2FKolkata")?.zone)
        assertEquals(kolkata, WallpaperLink.parse("$site/wallpaper.png?a=1&tz=Asia/Kolkata")?.zone)
        assertNull(WallpaperLink.parse("$site/wallpaper.png?tz=Mars/Base")?.zone)
        assertNull(WallpaperLink.parse("$site/wallpaper.png?cal=year")?.zone)
    }

    @Test
    fun `asks for the phone's zone only when the link has none`() {
        fun request(link: String) = WallpaperLink.parse(link)?.requestUrl(kolkata)

        assertEquals(
            "$site/wallpaper.png?cal=year&tz=Asia%2FKolkata",
            request("$site/wallpaper.png?cal=year"),
        )
        assertEquals(
            "$site/wallpaper.png?cal=year&tz=Europe/Paris",
            request("$site/wallpaper.png?cal=year&tz=Europe/Paris"),
        )
        assertEquals("$site/p/abc.png", request("$site/p/abc.png"))
    }

    @Test
    fun `never shows itself as text`() {
        val link = WallpaperLink.parse("$site/wallpaper.png?cal=life&born=1996-03-14")

        assertFalse("$link".contains("1996"))
    }
}
