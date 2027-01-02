# The iPhone shortcuts

`tools/shortcuts` makes three shortcuts. A person adds the one that fits their goal and pastes their wallpaper link once.

| Shortcut         | What it does                                                                                        | Runs by itself                |
| ---------------- | --------------------------------------------------------------------------------------------------- | ----------------------------- |
| Daymark          | Sets the picture as the Lock Screen wallpaper.                                                      | At midnight                   |
| Daymark Log      | Asks for a win or a loss and saves it, then sets the picture. At midnight it only sets the picture. | At midnight                   |
| Daymark Distance | Saves the distance of today and yesterday from Health, then sets the picture.                       | At midnight and when charging |

Make the files with:

```sh
bun run shortcuts apps/web/public/shortcuts
```

Apple signs them, which needs macOS 27 and a Mac that is logged in to iCloud. On an older macOS, add `--host <ssh host>` to sign on another Mac. macOS 26 drops the automations, so the command refuses what it signs. Add `--zone Asia/Kolkata` to make the files for one time zone only.

## One set for each time zone

An automation's time is stored as an exact moment, not as "midnight". The command therefore makes a folder for every offset from UTC, named after the minutes ahead of UTC on January 1, 2027. A site finds the folder for its visitor with `-new Date(2027, 0, 1).getTimezoneOffset()`.

## What to know before changing them

- Apple's certificates in the files end in January 2028. Make them again before that.
- Shared automations arrive switched off. iOS 26 ignores them, so people make one by hand there.
- Shortcuts names a shortcut after its file.
- Health can be read until ten minutes after the phone locks. That is why distance is saved when a charger is connected, and why it sends yesterday again.
- The last action is "Nothing". Without it, the phone asks before giving out the wallpaper as a result.
- The key is only sent as a header, never in an address.
