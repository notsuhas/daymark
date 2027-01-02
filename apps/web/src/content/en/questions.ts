/** A link is written as [words](https://address). */
export const QUESTIONS: readonly { title: string; body: string }[] = [
  {
    title: "What is a life calendar?",
    body: "It's your whole life drawn as a grid, with one dot for each week. The weeks behind you are filled in, and the rest are still open. A 90-year life comes to 4,680 dots.",
  },
  {
    title: "Whose idea was it?",
    body: "The idea comes from [The Life Calendar](https://thelifecalendar.com), which puts your life in weeks on your lock screen and fills in the next dot by itself. It builds on [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html), a 2014 post by Tim Urban on the blog Wait But Why. Daymark started from their idea and adds more ways to make it your own. It's a separate project, with its own code.",
  },
  {
    title: "How does the wallpaper change by itself?",
    body: "Your phone opens your Daymark link once a day and sets the picture it gets as your lock screen. The picture is drawn for that day.",
  },
  {
    title: "Which phones work?",
    body: "iPhones on iOS 26 or 27, and phones with Android 8 or newer. If your model isn't listed, enter its screen size.",
  },
  {
    title: "Will it fit around my clock and widgets?",
    body: "Yes. Choose your clock size and where your widgets sit, and the dots move out of the way. You can also drag them anywhere.",
  },
  {
    title: "Can I use my own photo?",
    body: "Yes. It becomes the background, and you can zoom, darken or blur it.",
  },
  {
    title: "Is my photo private?",
    body: "Your original photo never leaves your browser. The finished wallpaper is uploaded so your phone can download it. Anyone with its link can see it and delete it, so keep the link private. You can delete it yourself in the browser that made it.",
  },
  {
    title: "What do you store?",
    body: "Nothing, unless you add a photo or save your wallpaper. Your design and your birthday are part of the link itself, so keep that link private. A saved wallpaper keeps its designs, your notes and the public half of your passkey until you delete it. There's no email or password.",
  },
  {
    title: "Do I need to log in?",
    body: "No. Without a login you get a link that holds the whole design. Save it with a passkey if you want to change the wallpaper later without touching your phone, have several designs take turns, or note wins, losses and distances.",
  },
  {
    title: "What if I lose my passkey?",
    body: "Passkeys usually sync through iCloud, Google or your password manager. If yours is gone, copy the link from your phone and paste it under Already have a wallpaper? on this page. It opens the saved wallpaper too.",
  },
  {
    title: "Can I see the code?",
    body: "Yes, all of it is on GitHub, and there's a link at the top of this page. Anyone may use and change it under the AGPL license, as long as they share their changes too.",
  },
  {
    title: "What happens after the year or my deadline ends?",
    body: "A year calendar starts again on January 1, and a quarter, month or week starts again the same way. A goal calendar congratulates you for a day, then turns into a year calendar.",
  },
  {
    title: "How do I change the design?",
    body: "If you saved it with a passkey, open Your wallpaper at the top of this page and edit it there. Otherwise copy your link from Shortcuts or MacroDroid, or tap Copy link in the Daymark app. Paste it under Already have a wallpaper? and change what you like. Then paste the new link over the old one, or tap Change wallpaper in the app.",
  },
  {
    title: "How do I stop it?",
    body: "Delete the automation in Shortcuts or the macro in MacroDroid, or tap Turn off in the Daymark app. Then choose another wallpaper.",
  },
  {
    title: "Is it free?",
    body: "Yes, all of it, and so are Shortcuts and the Daymark app. There's nothing to unlock. If you prefer MacroDroid, its free version has ads.",
  },
];
