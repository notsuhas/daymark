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

## What the app does

It shows a preview and waits for a tap. Opening a link never changes the wallpaper by itself, because any app or page can send one.

## Verified links

The app also handles `https://daymark.theclau.de/wallpaper.png` and `/p/…` links from other apps, such as one sent in a chat. From Android 12 this needs proof that the site and the app belong together. Until then those links open in the browser and the button still works.

The site has to serve this at `https://daymark.theclau.de/.well-known/assetlinks.json`, with status 200, type `application/json` and no redirect:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "de.theclau.daymark",
      "sha256_cert_fingerprints": ["<SHA-256 of the release certificate>"]
    }
  }
]
```

The fingerprint comes from the real release key, so this has to wait until there is one. [release.md](release.md) shows how to print it. Right now the site answers that address with its home page. Android checks the file when the app is installed.
