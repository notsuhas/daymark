import { COPY_TOUCHES, type IFilm } from "./film";

export const IPHONE_27: IFilm = {
  phone: "iphone",
  screen: { width: 402, height: 874 },
  touches: {
    "iphone-site": COPY_TOUCHES,
    "ios-27": [
      [2.98, 340, 222],
      [9.81, 201, 806],
      [13.94, 355, 84],
      [18.1, 92, 524],
      [22.42, 160, 210],
      [26.3, 121, 202],
      [30.16, 138, 394],
      [32.78, 208, 394],
      [35.66, 271, 304],
      [38.99, 201, 600],
      [42.1, 210, 160],
      [47.53, 210, 160],
      [50.32, 180, 769],
      [63.22, 170, 221],
      [66.69, 237, 236],
      [69.62, 237, 236],
      [73.31, 181, 284],
      [77.34, 349, 781],
      [80.84, 180, 769],
      [93.79, 170, 221],
      [97.7, 153, 397],
      [105.41, 201, 266],
      [109.04, 364, 100],
      [112.15, 145, 461],
      [117.67, 120, 200],
      [122.16, 364, 100],
      [126.04, 123, 461],
      [129.81, 340, 513],
      [132.19, 340, 557],
      [136.07, 339, 819],
      [142.42, 293, 278],
    ],
  },
  scenes: [
    {
      text: "iPhone with iOS 27",
      say: "Here's how to put your calendar on your lock screen, on an iPhone with iOS 27.",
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
      say: "Now open the Shortcuts app, and tap the plus.",
      parts: [
        ["ios-27", 1.8, 4.6],
        ["ios-27", 9, 11.2],
      ],
    },
    {
      text: "Time of Day",
      say: "If it offers to describe a shortcut, tap Edit. Then tap Automation, and Time of Day.",
      parts: [
        ["ios-27", 12.6, 15],
        ["ios-27", 17, 19.4],
        ["ios-27", 21.4, 23.8],
      ],
    },
    {
      text: "12:00 AM",
      say: "Set the time to 12 AM, so every day starts with a new dot.",
      parts: [
        ["ios-27", 25.6, 27.4],
        ["ios-27", 29.5, 34.2],
        ["ios-27", 35, 36.8],
        ["ios-27", 38.5, 40],
      ],
    },
    {
      text: "Every Day",
      say: "Tap the arrow to check that it repeats every day, and that Automation is on.",
      parts: [
        ["ios-27", 41.5, 45],
        ["ios-27", 46.9, 48.4],
      ],
    },
    {
      text: "Get Contents of URL",
      say: "Search for Get Contents of URL, and add it. This is what downloads today's wallpaper.",
      parts: [
        ["ios-27", 49.7, 51.4],
        ["ios-27", 53, 59.8],
        ["ios-27", 62.6, 65],
      ],
    },
    {
      text: "Paste your link",
      say: "Tap the URL, and paste in your link.",
      parts: [
        ["ios-27", 69, 70.8],
        ["ios-27", 72.6, 74.6],
        ["ios-27", 76.6, 78.6],
      ],
    },
    {
      text: "Set Wallpaper Photo",
      say: "Under that, add Set Wallpaper Photo.",
      parts: [
        ["ios-27", 80.2, 81.8],
        ["ios-27", 86, 90.2],
        ["ios-27", 93.2, 95.2],
      ],
    },
    {
      text: "Pick a wallpaper",
      say: "Tap Wallpaper, and pick the one it should replace. It has to be one with a photo.",
      parts: [
        ["ios-27", 97, 98.8],
        ["ios-27", 103.8, 106.4],
        ["ios-27", 108.4, 110.4],
      ],
    },
    {
      text: "Lock, Home or both",
      say: "It changes both your lock screen and your home screen. If you only want the lock screen, untick Home Screen here.",
      parts: [
        ["ios-27", 111.5, 114],
        ["ios-27", 116.5, 119.2],
        ["ios-27", 121.4, 123.8],
      ],
    },
    {
      text: "Turn these off",
      say: "This part matters. Tap the arrow, and turn everything here off. Otherwise, your iPhone crops the picture, and asks you every time.",
      parts: [["ios-27", 125.3, 134]],
    },
    {
      text: "Try it",
      say: "Tap play to try it. When your iPhone asks, tap Allow.",
      parts: [
        ["ios-27", 135.4, 139.4],
        ["ios-27", 141.6, 143.6],
        ["ios-27", 146, 147.6],
      ],
    },
    {
      text: "Saved",
      say: "There's nothing to save. Your iPhone already did that.",
      parts: [["ios-27", 153, 155]],
    },
  ],
  end: {
    text: "Done",
    say: "That's it. From now on, your lock screen updates itself every night, at midnight.",
  },
};
