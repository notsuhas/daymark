import { expect, test } from "bun:test";

import { editOf } from "../edit-link";

test.each([
  [
    "https://daymark.test/wallpaper.png?cal=year&lang=en&w=1290&tz=Asia%2FKolkata",
    "/year?w=1290&tz=Asia%2FKolkata",
  ],
  [
    "  daymark.test/wallpaper.png?cal=goal&title=50%25+off&tz=UTC\n",
    "/goal?title=50%25+off&tz=UTC",
  ],
  ["https://daymark.test/wallpaper.png?cal=life&born=1996-03-14", "/life?born=1996-03-14&tz=auto"],
])("%s opens its design", (link, address) => {
  expect(editOf(link)).toEqual({ address });
});

test.each([
  ["https://daymark.test/p/0123456789abcdef0123456789abcdef.png", "photo"],
  ["https://daymark.test/wallpaper.png?cal=decade", "unknown"],
  ["https://example.com/picture.png?cal=year", "unknown"],
  ["my wallpaper", "unknown"],
  ["", "unknown"],
])("%p is refused", (link, problem) => {
  expect(editOf(link)).toHaveProperty("problem", problem);
});
