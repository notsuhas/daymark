export interface IPhoto {
  image: ImageBitmap;
  /** Center of the crop, from 0 to 1 across the photo's spare width and height. */
  x: number;
  y: number;
  zoom: number;
  dim: number;
  blur: number;
}

const BLUR_STEP = 2;

export async function openPhoto(file: File): Promise<IPhoto> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });

  return { image, x: 0.5, y: 0.5, zoom: 1, dim: 35, blur: 0 };
}

/** The part of the photo that fills a screen, and how much is left over to move around in. */
function cropOf(photo: IPhoto, width: number, height: number) {
  const scale = Math.max(width / photo.image.width, height / photo.image.height) * photo.zoom;
  const cropWidth = width / scale;
  const cropHeight = height / scale;
  const spareX = photo.image.width - cropWidth;
  const spareY = photo.image.height - cropHeight;

  return { scale, cropWidth, cropHeight, spareX, spareY };
}

export function movePhoto(
  photo: IPhoto,
  by: { x: number; y: number },
  width: number,
  height: number,
) {
  const { scale, spareX, spareY } = cropOf(photo, width, height);
  const shift = (from: number, delta: number, spare: number) =>
    spare < 1 ? from : Math.min(Math.max(from - delta / scale / spare, 0), 1);

  return { ...photo, x: shift(photo.x, by.x, spareX), y: shift(photo.y, by.y, spareY) };
}

/** Shrinking and enlarging again blurs the photo in every browser, unlike canvas filters. */
export function renderPhoto(
  photo: IPhoto,
  width: number,
  height: number,
  ground: string,
): HTMLCanvasElement {
  const canvas = canvasOf(width, height);
  const context = canvas.getContext("2d");

  if (!context) return canvas;

  const { cropWidth, cropHeight, spareX, spareY } = cropOf(photo, width, height);
  const shrink = 1 + photo.blur * 1.5;
  const small = canvasOf(Math.round(width / shrink), Math.round(height / shrink));
  const smallContext = small.getContext("2d");

  smallContext?.drawImage(
    photo.image,
    spareX * photo.x,
    spareY * photo.y,
    cropWidth,
    cropHeight,
    0,
    0,
    small.width,
    small.height,
  );

  let current = small;

  while (current.width * BLUR_STEP < width) {
    const larger = canvasOf(current.width * BLUR_STEP, current.height * BLUR_STEP);

    larger.getContext("2d")?.drawImage(current, 0, 0, larger.width, larger.height);
    current = larger;
  }

  // Parts of a picture can be see-through, and a wallpaper can't.
  context.fillStyle = `#${ground}`;
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  context.drawImage(current, 0, 0, width, height);
  context.fillStyle = `rgba(0, 0, 0, ${photo.dim / 100})`;
  context.fillRect(0, 0, width, height);

  return canvas;
}

function canvasOf(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  return canvas;
}
