/** Change these to host your own copy. Nothing else in the site names an address. */
export const DEPLOYMENT = {
  /** Your own domain on Cloudflare, or the workers.dev address of the Worker. */
  url: "https://daymark.theclau.de",
  /** The AGPL asks you to offer the source of the version you run, so link to yours. */
  repo: "https://github.com/notsuhas/daymark",
  /** The Android app's ID, for the button that opens it. */
  androidApp: "de.theclau.daymark",
  /** Where the daily quotes come from: JSON with a list of `text` and `author`. */
  quotes: "https://cdn.jsdelivr.net/gh/storopoli/stoic-quotes@main/data/quotes.json",
  worker: "daymark",
  /** The R2 bucket for photo wallpapers. The first deploy creates it. */
  photos: "daymark-photos",
};
