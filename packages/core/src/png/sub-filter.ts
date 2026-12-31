const CHANNELS = 3;

/** Turns RGB rows into PNG rows that store each pixel as the difference from the one to its left. */
export function filterRows(rgb: Uint8Array, width: number, height: number): Uint8Array {
  const rowBytes = width * CHANNELS;
  const filtered = new Uint8Array((rowBytes + 1) * height);

  for (let y = 0; y < height; y++) {
    const from = y * rowBytes;
    const to = y * (rowBytes + 1);

    filtered[to] = 1;

    for (let i = 0; i < rowBytes; i++) {
      const left = i < CHANNELS ? 0 : (rgb[from + i - CHANNELS] ?? 0);

      filtered[to + 1 + i] = (rgb[from + i] ?? 0) - left;
    }
  }

  return filtered;
}

export function unfilterRows(filtered: Uint8Array, width: number, height: number): Uint8Array {
  const rowBytes = width * CHANNELS;
  const rgb = new Uint8Array(rowBytes * height);

  for (let y = 0; y < height; y++) {
    const from = y * (rowBytes + 1) + 1;
    const to = y * rowBytes;

    for (let i = 0; i < rowBytes; i++) {
      const left = i < CHANNELS ? 0 : (rgb[to + i - CHANNELS] ?? 0);

      rgb[to + i] = (filtered[from + i] ?? 0) + left;
    }
  }

  return rgb;
}
