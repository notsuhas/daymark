export interface ISetupStep {
  title: string;
  detail: string;
  copiesLink?: true;
}

export interface ISetupGuide {
  platform: "iphone" | "android";
  app: string;
  steps: readonly ISetupStep[];
  troubleshooting: readonly { problem: string; fix: string }[];
}

export const SETUP_GUIDES: readonly ISetupGuide[] = [
  {
    platform: "iphone",
    app: "Shortcuts",
    steps: [
      {
        title: "Add a photo wallpaper",
        detail:
          "Open Settings, then Wallpaper, then Add New Wallpaper. Tap Photos, pick any picture and tap Add. Daymark will replace that picture. A Color or Emoji wallpaper won't work here.",
      },
      {
        title: "Start a new shortcut",
        detail:
          "Open the Shortcuts app and tap +. On iOS 27, if you see Describe a shortcut, tap Edit to build it by hand.",
      },
      {
        title: "Paste your link",
        detail:
          "Search for Get Contents of URL and add it. Tap URL and paste your Daymark link. This action downloads the wallpaper.",
        copiesLink: true,
      },
      {
        title: "Set the wallpaper",
        detail:
          "Search for Set Wallpaper Photo and add it below. Its picture should be Contents of URL. Tap Wallpaper and choose the one you added. Then tap Lock Screen and Home Screen, and untick Home Screen.",
      },
      {
        title: "Turn off two options",
        detail:
          "Tap the arrow on Set Wallpaper Photo to show its options. Turn off Show Preview and Crop to Subject. With Show Preview on, the shortcut stops and waits for you.",
      },
      {
        title: "Run it once",
        detail:
          "Tap the play button. If your iPhone asks for permission, choose Always Allow, or Allow if that's the only choice. Check your lock screen, then save the shortcut.",
      },
      {
        title: "Run it every day on iOS 27",
        detail:
          "Open the shortcut and tap Edit, then Automation, then Time of Day. Turn the wheels to a time after midnight, such as 5:00 AM. Check that Repeat says Every Day and Automation is on. If you see Confirm Before Run, turn it off. Then tap the info button, tap Privacy and turn on Allow Running When Locked.",
      },
      {
        title: "Or run it every day on iOS 26",
        detail:
          "Tap Automation at the bottom, then +, then Time of Day. Pick a time after midnight, such as 5:00 AM, and keep Daily. Select Run Immediately. You may need to scroll down to see it. Tap Next and choose your shortcut.",
      },
    ],
    troubleshooting: [
      {
        problem: "It asks for confirmation every day",
        fix: "On iOS 27, edit the shortcut and turn off Confirm Before Run if it's there. Tap the info button, then Privacy, and turn on Allow Running When Locked. On iOS 26, open the automation and change Run After Confirmation to Run Immediately.",
      },
      {
        problem: "The wallpaper is cropped",
        fix: "Turn off Crop to Subject in Set Wallpaper Photo. If it still doesn't fit, make a new link with your exact iPhone model selected and paste it over the old one.",
      },
      {
        problem: "Nothing happened overnight",
        fix: "Run the shortcut by hand and answer anything it asks. Check that Show Preview is off and a wallpaper is chosen in Set Wallpaper Photo. Then check that the automation is on. Your iPhone also needs to be on and connected to the internet at that time.",
      },
      {
        problem: "The day is off by one",
        fix: "Make sure the automation runs after midnight, not before. Your link also keeps the time zone it was made in. If you've moved to another one, make a new link and paste it over the old one.",
      },
    ],
  },
  {
    platform: "android",
    app: "MacroDroid",
    steps: [
      {
        title: "Install MacroDroid",
        detail:
          "Get MacroDroid from Google Play and open it. In its settings, tap Ignore Battery Optimisations and allow it. This helps keep Android from closing it overnight.",
      },
      {
        title: "Choose a time",
        detail:
          "Tap Add Macro and add the Day/Time trigger. Pick a time after midnight, such as 5:00 AM, and select all seven days. Turn on Use Alarm so it runs on time.",
      },
      {
        title: "Paste your link",
        detail:
          "Add the HTTP Request action. Set the request method to GET and paste your Daymark link into URL.",
        copiesLink: true,
      },
      {
        title: "Save the download to a file",
        detail:
          "In the same action, turn on Block next action until complete. Under the response options, choose Save HTTP response to file. Pick a folder and name the file daymark.png.",
      },
      {
        title: "Set the wallpaper",
        detail:
          "Add the Set Wallpaper action below it. Choose Image, then Lock Screen, then Dynamic filename. Pick the same folder and enter daymark.png. Don't use Static filename, because it keeps showing the first picture.",
      },
      {
        title: "Test and save",
        detail:
          "Open the editor menu and tap Test actions. Check your lock screen, then tap the tick. Name the macro Daymark and save it.",
      },
    ],
    troubleshooting: [
      {
        problem: "It asks for confirmation every day",
        fix: "This setup shouldn't ask you anything. Check that Set Wallpaper uses Image, not Live Wallpaper (Preview Screen). Then open Troubleshooting from the MacroDroid side menu and allow anything listed under Issues Identified.",
      },
      {
        problem: "The wallpaper is cropped",
        fix: "Make a new link with your exact phone selected and paste it over the old one. If your phone isn't listed, enter its screen size in pixels. You can also turn on Center crop to fit screen in Set Wallpaper to keep the picture centered.",
      },
      {
        problem: "Nothing happened overnight",
        fix: "Turn on Ignore Battery Optimisations in the MacroDroid settings, and Use Alarm in the Day/Time trigger. Some phones, including Xiaomi, also need Autostart turned on for MacroDroid. If it still fails, the System Log shows which step stopped.",
      },
      {
        problem: "The day is off by one",
        fix: "Make sure the trigger runs after midnight, not before. Check that Block next action until complete is on, or yesterday's file may be used. If you've changed time zone, make a new link, because each link keeps the one it was made in.",
      },
    ],
  },
];
