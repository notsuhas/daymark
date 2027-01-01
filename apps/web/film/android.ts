import type { IFilm } from "./film";

export const ANDROID: IFilm = {
  phone: "android",
  screen: { width: 1080, height: 2424 },
  touches: {
    android: [
      [2.9, 540, 1900, 540, 700],
      [4.55, 540, 2000, 540, 400],
      [6.1, 540, 2000, 540, 400],
      [7.5, 540, 2000, 540, 400],
      [9.1, 540, 1000, 540, 1900],
      [11.45, 434, 1087],
      [14.55, 923, 377],
      [17, 876, 1404],
      [19.4, 1000, 1058],
      [22.2, 884, 1387],
      [27.05, 726, 1387],
      [31.45, 540, 1900, 540, 1200],
      [33.6, 575, 1587],
      [37, 540, 1906],
      [40.65, 970, 268],
      [43.9, 94, 268],
    ],
  },
  scenes: [
    {
      text: "Android",
      say: "Here's how to put your calendar on your lock screen, on Android.",
      parts: [["android", 0.3, 1.5]],
    },
    {
      text: "Design it",
      say: "Start by designing your wallpaper on the Daymark site.",
      parts: [["android", 2.3, 6.9]],
    },
    {
      text: "Get the app",
      say: "Then download the app. It's tiny, and it's free. When it's there, tap Open.",
      parts: [["android", 8.7, 15.4]],
    },
    {
      text: "Allow your browser",
      say: "Android asks if your browser may install apps. Go to Settings, and allow it.",
      parts: [["android", 15.6, 20.1]],
    },
    {
      text: "Install",
      say: "Tap Install. If Play Protect offers to scan the app first, let it.",
      parts: [["android", 20.2, 27.3]],
    },
    {
      text: "Open in the app",
      say: "Back on the site, tap Open in the app. That sends your wallpaper over.",
      parts: [
        ["android", 30.3, 33.8],
        ["android", 35, 35.5],
      ],
    },
    {
      text: "Turn on",
      say: "Check the preview, and tap Turn on.",
      parts: [["android", 35.3, 39.6]],
    },
    {
      text: "Lock, home or both",
      say: "In the settings, you can show it on your home screen too, or pick another time.",
      parts: [["android", 40, 45.2]],
    },
  ],
  end: {
    text: "Done",
    say: "That's it. From now on, your lock screen updates itself every night, just after midnight.",
  },
};
