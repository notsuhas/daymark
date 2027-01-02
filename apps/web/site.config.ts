/** Change these to host your own copy. Nothing else in the site names an address. */
export const DEPLOYMENT = {
  /** Your own domain on Cloudflare, or the workers.dev address of the Worker. */
  url: "https://daymark.theclau.de",
  /** The AGPL asks you to offer the source of the version you run, so link to yours. */
  repo: "https://github.com/notsuhas/daymark",
  /** Where people report problems and suggest things. */
  issues: "https://github.com/notsuhas/daymark/issues/new/choose",
  /** The Android app's ID, for the button that opens it. */
  androidApp: "de.theclau.daymark",
  /** The SHA-256 of the key that signs that app. Android then lets it open this site's links. */
  androidKey:
    "B0:45:B1:A8:0D:EF:95:E6:57:36:3B:90:C9:86:FB:6A:33:5B:8E:19:CB:79:9F:5A:60:E2:07:B6:A4:B9:6B:58",
  /** Where the daily quotes come from: JSON with a list of `text` and `author`. */
  quotes: "https://cdn.jsdelivr.net/gh/storopoli/stoic-quotes@main/data/quotes.json",
  worker: "daymark",
  /** The R2 bucket for saved wallpapers and photos. The first deploy creates it. */
  storage: "daymark-photos",
};
