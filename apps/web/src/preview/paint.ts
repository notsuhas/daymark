import { drawBands, LEVELS, parseColor, type IQuote, type TDay, type TDesign } from "@daymark/core";

/** Little-endian RGBA for each palette index. Index 0 stays clear so the background shows. */
function inksOf(design: TDesign): Uint32Array {
  const inks = [0];

  for (const hex of [design.lived, design.today, design.ahead, design.ink ?? design.lived]) {
    const { rgb, alpha } = parseColor(hex);

    for (let level = 1; level <= LEVELS; level++) {
      const opacity = Math.round(((alpha * level) / LEVELS) * 255);

      inks.push((opacity << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0]);
    }
  }

  return Uint32Array.from(inks);
}

/** Draws the same bands the Worker sends to the phone. */
export function paintWallpaper(
  canvas: HTMLCanvasElement,
  design: TDesign,
  today: TDay,
  photo: HTMLCanvasElement | undefined,
  quote?: IQuote,
) {
  const context = canvas.getContext("2d");
  const marks = new OffscreenCanvas(design.w, design.h);
  const marksContext = marks.getContext("2d");

  if (!context || !marksContext) return;

  if (canvas.width !== design.w) canvas.width = design.w;
  if (canvas.height !== design.h) canvas.height = design.h;

  const inks = inksOf(design);

  for (const band of drawBands(design, today, quote)) {
    if (!band.pixels) continue;

    const image = marksContext.createImageData(design.w, band.height);
    const pixels = new Uint32Array(image.data.buffer);

    for (let i = 0; i < pixels.length; i++) pixels[i] = inks[band.pixels[i] ?? 0] ?? 0;

    marksContext.putImageData(image, 0, band.y);
  }

  context.fillStyle = `#${design.ground}`;
  context.fillRect(0, 0, design.w, design.h);

  if (photo) context.drawImage(photo, 0, 0, design.w, design.h);

  context.drawImage(marks, 0, 0);
}

/** Whether a lock screen would switch to dark text on this color. */
export function isLight(hex: string): boolean {
  const { rgb } = parseColor(hex);

  return rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 150;
}
