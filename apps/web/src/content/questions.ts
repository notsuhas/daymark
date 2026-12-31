export interface IQuestion {
  question: string;
  answer: string;
}

export const QUESTIONS: readonly IQuestion[] = [
  {
    question: "How does the wallpaper update itself?",
    answer:
      "Your phone opens your Daymark link once a day and sets the picture it gets as your lock screen. The picture is drawn for that day, so the marks move on by themselves. You set this up once, using Shortcuts on iPhone or MacroDroid on Android.",
  },
  {
    question: "Which phones does it work on?",
    answer:
      "The size list covers iPhones from the iPhone 8 on, and many recent Android phones. The setup steps are written for iOS 26 and iOS 27, and for Android phones that can run MacroDroid. Menus may look a little different on other versions.",
  },
  {
    question: "What happens at the end of the year, or after my deadline?",
    answer:
      "A year calendar starts again on January 1. A goal fills its last mark on the deadline and congratulates you the day after. Then it switches to the year calendar, so your lock screen stays useful.",
  },
  {
    question: "Can I change my design later?",
    answer:
      "Yes. Make a new design, copy its link and paste it over the old one in Shortcuts or MacroDroid. The rest of your setup stays the same.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. There is nothing to sign up for. Your link holds the whole design, so keep a copy if you want to use it again.",
  },
  {
    question: "Can I use my own photo?",
    answer:
      "Yes. The photo is turned into a wallpaper in your browser, and the original never leaves it. Only the finished wallpaper is uploaded, so your phone can fetch it each day.",
  },
  {
    question: "What do you store, and who can see it?",
    answer:
      "Without a photo, nothing is saved on a server. Your design, including your birth date if you add one, is in the link itself. With a photo, the finished wallpaper is stored until you delete it with the button shown after you create it. Anyone who has a link can see its wallpaper, so share it with care.",
  },
  {
    question: "How do I stop it?",
    answer:
      "Turn off or delete the automation in Shortcuts, or the macro in MacroDroid. Then choose another wallpaper. If you used a photo, delete the stored wallpaper with the button shown after you created it.",
  },
  {
    question: "What does it cost?",
    answer: "Daymark is free. Shortcuts is free too, and MacroDroid has a free version with ads.",
  },
];
