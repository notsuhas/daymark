import { COPY_TOUCHES, type IFilm } from "./film";

export const IPHONE_26: IFilm = {
  phone: "iphone",
  screen: { width: 402, height: 874 },
  touches: {
    "iphone-site": COPY_TOUCHES,
    "ios-26": [
      [2.25, 201, 822],
      [4.2, 201, 549],
      [6.3, 200, 245],
      [9.9, 127, 470, 127, 406],
      [12.2, 196, 470, 196, 406],
      [14.7, 259, 421],
      [17.4, 330, 640, 330, 400],
      [19.75, 120, 775],
      [22.4, 350, 100],
      [24.8, 99, 285],
      [27.5, 180, 471],
      [32.4, 200, 293],
      [34.85, 237, 176],
      [36.45, 237, 176],
      [38.3, 181, 226],
      [40.9, 349, 774],
      [42.75, 180, 770],
      [48, 200, 293],
      [51.7, 153, 336],
      [54.7, 200, 406],
      [56.65, 364, 100],
      [59, 283, 369],
      [62.8, 120, 210],
      [66.4, 120, 210],
      [68.75, 364, 110],
      [71.1, 287, 401],
      [73.45, 340, 453],
      [75.15, 340, 497],
      [76.9, 340, 541],
      [80.45, 339, 819],
      [86.3, 364, 100],
    ],
  },
  scenes: [
    {
      text: "iPhone with iOS 26",
      say: "Here's how to put your calendar on your lock screen, on an iPhone with iOS 26.",
      parts: [["iphone-site", 0.2, 1.4]],
    },
    {
      text: "Copy your link",
      say: "Design your wallpaper on the Daymark site. When you like it, scroll down and copy your link.",
      parts: [
        ["iphone-site", 1.4, 6],
        ["iphone-site", 10.3, 13.4],
      ],
    },
    {
      text: "Open Shortcuts",
      say: "Now open the Shortcuts app, and go to Automation.",
      parts: [["ios-26", 0.6, 3.3]],
    },
    {
      text: "Time of Day",
      say: "Tap New Automation, then Time of Day.",
      parts: [["ios-26", 3.3, 7.4]],
    },
    {
      text: "12:00 AM",
      say: "Set the time to 12 AM, so every day starts with a new dot.",
      parts: [["ios-26", 9.2, 16.2]],
    },
    {
      text: "Run Immediately",
      say: "Keep it on Daily, and choose Run Immediately, so it never has to ask you first.",
      parts: [["ios-26", 16.9, 21.2]],
    },
    {
      text: "Create New Shortcut",
      say: "Tap Next, then Create New Shortcut.",
      parts: [["ios-26", 21.5, 26.6]],
    },
    {
      text: "Get Contents of URL",
      say: "Search for Get Contents of URL, and add it. This is what downloads today's wallpaper.",
      parts: [["ios-26", 26.9, 34]],
    },
    {
      text: "Paste your link",
      say: "Tap the URL, and paste in your link.",
      parts: [["ios-26", 34.3, 42]],
    },
    {
      text: "Set Wallpaper Photo",
      say: "Under that, add Set Wallpaper Photo.",
      parts: [["ios-26", 42.2, 50]],
    },
    {
      text: "Pick a wallpaper",
      say: "Tap Wallpaper, and pick the one it should replace. It has to be one with a photo.",
      parts: [["ios-26", 51, 58.2]],
    },
    {
      text: "Lock, Home or both",
      say: "It changes both your lock screen and your home screen. If you only want one of them, untick the other one here.",
      parts: [
        ["ios-26", 58.4, 64.8],
        ["ios-26", 65.6, 70],
      ],
    },
    {
      text: "Turn these off",
      say: "This part matters. Tap the arrow, and turn all of these off. Otherwise, your iPhone crops the picture, and asks you every time.",
      parts: [["ios-26", 70.3, 78.6]],
    },
    {
      text: "Try it",
      say: "Tap play to try it. If your iPhone asks, choose Always Allow.",
      parts: [["ios-26", 79.5, 83.6]],
    },
    {
      text: "Save it",
      say: "Then tap the tick to save it.",
      parts: [
        ["ios-26", 85, 86.7],
        ["ios-26", 88.9, 89.6],
      ],
    },
  ],
  end: {
    text: "Done",
    say: "That's it. From now on, your lock screen updates itself every night, at midnight.",
  },
};
