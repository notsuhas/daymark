import { phoneFrom } from "./phone-from-screen";

/** The phone this page is open on, or nothing on a computer. */
export const THIS_PHONE = phoneFrom(navigator.userAgent, {
  width: window.screen.width,
  height: window.screen.height,
  density: window.devicePixelRatio,
});
