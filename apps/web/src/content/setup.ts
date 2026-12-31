import type { TPlatform } from "./strings";

/** Text between double asterisks is something to look for on the phone, and is shown in bold. */
interface IGuideStep {
  text: string;
  hasLink?: true;
}

export interface IGuidePart {
  title: string;
  steps: readonly IGuideStep[];
  warning?: { title: string; text: string };
  note?: string;
}

interface IGuide {
  app: string;
  parts: readonly IGuidePart[];
  troubleshooting: readonly { title: string; body: string }[];
}

export const GUIDES: Record<TPlatform, IGuide> = {
  iphone: {
    app: "Shortcuts",
    parts: [
      {
        title: "Add a daily automation",
        steps: [
          {
            text: "Open **Shortcuts** and tap **+**. If you see **Describe a shortcut**, tap **Edit**.",
          },
          { text: "Tap **Automation**, then **Time of Day**." },
          { text: "Choose a time after midnight, such as **5:00 AM**, and keep **Every Day**." },
        ],
        note: "On iOS 26, open the **Automation** tab first. Tap **+**, then **Time of Day**, keep **Daily** and select **Run Immediately**.",
      },
      {
        title: "Set the wallpaper",
        steps: [
          { text: "Add **Get Contents of URL** and paste in your link.", hasLink: true },
          {
            text: "Below it, add **Set Wallpaper Photo**. Tap **Wallpaper** and pick the one to replace.",
          },
          { text: "Tap **Lock Screen and Home Screen** and untick **Home Screen**." },
        ],
        warning: {
          title: "Turn off Show Preview and Crop to Subject",
          text: "They're under the arrow on Set Wallpaper Photo. If they stay on, your iPhone waits for you to confirm and crops the picture.",
        },
        note: "Press **play** to try it now, and choose **Always Allow** if your iPhone asks. You need a photo wallpaper to replace, so if there's none in the list, add any photo in **Settings**, under **Wallpaper**.",
      },
    ],
    troubleshooting: [
      {
        title: "It asks for confirmation every day",
        body: "On iOS 27, edit the shortcut and turn off Confirm Before Run if it's there. Then tap the info button, open Privacy and turn on Allow Running When Locked. On iOS 26, open the automation and select Run Immediately.",
      },
      {
        title: "The wallpaper is cropped",
        body: "Turn off Crop to Subject in Set Wallpaper Photo. If it still doesn't fit, make a new link with your exact iPhone model and paste it over the old one.",
      },
      {
        title: "Nothing happened overnight",
        body: "Run the shortcut by hand and answer anything it asks. Check that Show Preview is off and that the automation is on. Your iPhone also has to be on and online at that time.",
      },
      {
        title: "The day is off by one",
        body: "Make sure the automation runs after midnight. Your link also keeps the time zone it was made with, so make a new one if you've moved.",
      },
    ],
  },
  android: {
    app: "MacroDroid",
    parts: [
      {
        title: "Add a daily macro",
        steps: [
          { text: "Install **MacroDroid** from Google Play and tap **Add Macro**." },
          {
            text: "Add the **Day/Time** trigger. Choose a time after midnight, such as **5:00 AM**, and select all seven days.",
          },
          { text: "Turn on **Use Alarm** so it runs on time." },
        ],
        note: "In the MacroDroid settings, allow **Ignore Battery Optimisations**. Otherwise Android may close it overnight.",
      },
      {
        title: "Set the wallpaper",
        steps: [
          {
            text: "Add the **HTTP Request** action. Choose **GET** and paste in your link.",
            hasLink: true,
          },
          {
            text: "Turn on **Block next action until complete**. Then choose **Save HTTP response to file** and name the file **daymark.png**.",
          },
          {
            text: "Add **Set Wallpaper**. Choose **Image**, **Lock Screen**, then **Dynamic filename**, and pick the same folder and file.",
          },
        ],
        warning: {
          title: "Don't choose Static filename",
          text: "It keeps showing the first picture instead of the new one each day.",
        },
        note: "Open the menu and tap **Test actions** to try it now. Then tap the tick and save the macro.",
      },
    ],
    troubleshooting: [
      {
        title: "It asks for confirmation every day",
        body: "Check that Set Wallpaper uses Image, not Live Wallpaper. Then open Troubleshooting from the MacroDroid side menu and allow anything it lists.",
      },
      {
        title: "The wallpaper is cropped",
        body: "Make a new link with your exact phone model and paste it over the old one. If your phone isn't listed, enter its screen size in pixels.",
      },
      {
        title: "Nothing happened overnight",
        body: "Turn on Ignore Battery Optimisations in the MacroDroid settings, and Use Alarm in the trigger. Some phones, including Xiaomi, also need Autostart turned on. The System Log shows which step stopped.",
      },
      {
        title: "The day is off by one",
        body: "Make sure the trigger runs after midnight and that Block next action until complete is on. Your link also keeps the time zone it was made with, so make a new one if you've moved.",
      },
    ],
  },
};
