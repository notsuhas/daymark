# Opening the app from the site

## The button

```
intent://open?link=<LINK>#Intent;scheme=daymark;package=de.theclau.daymark;S.browser_fallback_url=<FALLBACK>;end
```

- `<LINK>` is the whole wallpaper link, through `encodeURIComponent`.
- `<FALLBACK>` is the page to show when the app isn't installed, through `encodeURIComponent`. Don't put the wallpaper link in it.

```js
const intent = (link, fallback) =>
  `intent://open?link=${encodeURIComponent(link)}` +
  "#Intent;scheme=daymark;package=de.theclau.daymark;" +
  `S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
```

Use it as the `href` of a normal link that people tap. Browsers block it when a script opens it without a tap. The `package` part makes sure that only this app gets the link.

Photo links don't say which time zone they were made for. Add it, so the app knows when the day changes: `https://daymark.theclau.de/p/<id>.png?tz=Asia%2FKolkata`. The site ignores it.

Chrome supports `intent:` links. Other browsers may not, so keep the button that copies the link next to it.

`daymark://open?link=<LINK>` also opens the app, but does nothing when it isn't installed.

A saved wallpaper's link has its key after a `#`. `encodeURIComponent` turns that into `%23`, so the key arrives in the app and isn't part of any request.

The link can be on any server. The `package` is the application ID, so a site for another copy of the app uses that copy's ID.

## What the app does

It shows a preview with the name of the server and waits for a tap. Opening a link never changes the wallpaper by itself, because any app or page can send one.

## Verified links

The app also handles `/wallpaper.png`, `/p/…` and `/w/…` links on its default server, such as one sent in a chat. From Android 12 this needs proof that the site and the app belong together. Until then those links open in the browser and the button still works.

The site has to serve this at `https://daymark.theclau.de/.well-known/assetlinks.json`, with status 200, type `application/json` and no redirect:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "de.theclau.daymark",
      "sha256_cert_fingerprints": [
        "B0:45:B1:A8:0D:EF:95:E6:57:36:3B:90:C9:86:FB:6A:33:5B:8E:19:CB:79:9F:5A:60:E2:07:B6:A4:B9:6B:58"
      ]
    }
  }
]
```

The fingerprint belongs to the release key. A copy signed with another key needs its own. Android checks the file when the app is installed.
