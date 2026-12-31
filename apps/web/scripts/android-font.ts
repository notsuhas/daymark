// Gives the Android app the site's font. Android can't read woff2, so this unpacks it.
import { file, write } from "bun";
import { decompress } from "wawoff2";

const FONT = `${import.meta.dir}/../node_modules/@fontsource/instrument-sans`;
const APP = `${import.meta.dir}/../../android/app/src/main`;

for (const [name, weight] of Object.entries({ regular: 400, semibold: 600 })) {
  const packed = await file(`${FONT}/files/instrument-sans-latin-${weight}-normal.woff2`).bytes();

  await write(`${APP}/res/font/${name}.ttf`, await decompress(packed));
}

// The license has to travel with the font.
await write(`${APP}/assets/instrument-sans-license.txt`, file(`${FONT}/LICENSE`));
