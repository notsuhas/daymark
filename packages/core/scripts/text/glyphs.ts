import { file, resolveSync } from "bun";
import { parse, type Font } from "opentype.js";
import { decompress } from "wawoff2";

import { encodeUnit, UNITS, type TGlyphs } from "../../src/text/outline";

/** text.ts leaves a quarter of the text size free around a line. */
const MAX_REACH = 250;
/** How far letters may go above and below the baseline. `inkOf` in plan.ts keeps this much. */
const MAX_RISE = 1000;
const MAX_DROP = 250;

/** Outlines of these letters. A font leaves out the ones it doesn't have. */
export async function glyphsOf(
  packageName: string,
  style: string,
  letters: Iterable<string>,
): Promise<TGlyphs> {
  const name = packageName.slice(packageName.indexOf("/") + 1);
  const fonts: Font[] = [];

  for (const subset of ["latin", "latin-ext"]) {
    const path = `${packageName}/files/${name}-${subset}-${style}.woff2`;
    const woff = await file(resolveSync(path, import.meta.dir)).arrayBuffer();

    fonts.push(parse(new Uint8Array(await decompress(Buffer.from(woff))).buffer));
  }

  const table: Record<string, readonly [number, string]> = {};

  for (const char of letters) {
    const font = fonts.find((candidate) => candidate.charToGlyphIndex(char) > 0);

    if (font) table[char] = outlineOf(font, char);
  }

  return table;
}

function outlineOf(font: Font, char: string): readonly [advance: number, outline: string] {
  const glyph = font.charToGlyph(char);
  const advance = Math.round(((glyph.advanceWidth ?? 0) / font.unitsPerEm) * UNITS);
  const at = (...n: number[]) => n.map((v) => encodeUnit(Math.round(v))).join("");
  const { yMin, yMax } = glyph.getMetrics();
  const [drop, rise] = [-yMin, yMax].map((height) => (height / font.unitsPerEm) * UNITS);
  let pen = "";

  if (!(Number(drop) <= MAX_DROP && Number(rise) <= MAX_RISE))
    console.warn(`${char} is taller than its line: ${rise} up and ${drop} down`);

  const outline = glyph.getPath(0, 0, UNITS).commands.map((c) => {
    if (c.type === "Z") return "";
    if (c.type === "C") throw new Error(`${char} has a cubic curve, which text.ts can't draw`);

    const reach = Math.max(-c.x, c.x - advance);

    if (reach > MAX_REACH) throw new Error(`${char} reaches ${reach} units past its advance`);

    const isStill = c.type === "L" && at(c.x, c.y) === pen;

    pen = at(c.x, c.y);

    if (isStill) return "";

    return c.type === "Q" ? `Q${at(c.x1, c.y1)}${pen}` : `${c.type}${pen}`;
  });

  return [advance, outline.join("")];
}
