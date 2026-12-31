import { expect, test } from "bun:test";

import { pinOf } from "../update-blood";

const CHECKSUMS = [
  `${"0".repeat(64)}  api-diff.txt`,
  `${"1".repeat(64)}  blood-0.1.2-linux-arm64.tar.gz`,
  `${"2".repeat(64)}  blood-0.1.2-linux-x86_64.tar.gz`,
  `${"3".repeat(64)}  blood-0.1.2-macos-arm64.tar.gz`,
  `${"4".repeat(64)}  blood-0.1.2-windows-x86_64.zip`,
];

test("a release gives the version and a checksum for each archive", () => {
  expect(pinOf(CHECKSUMS.join("\n"))).toEqual({
    version: "0.1.2",
    sha256: {
      "macos-arm64": "3".repeat(64),
      "linux-arm64": "1".repeat(64),
      "linux-x86_64": "2".repeat(64),
    },
  });
});

test("a release without an archive for every computer is refused", () => {
  expect(() => pinOf(CHECKSUMS.slice(0, 3).join("\n"))).toThrow("macos-arm64");
});
