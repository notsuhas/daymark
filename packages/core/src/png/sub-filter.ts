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

/** Adds the filter byte that leaves a row as it is. */
export function plainRows(rgb: Uint8Array, width: number, height: number) {
  const stride = width * CHANNELS;
  const rows = new Uint8Array((stride + 1) * height);

  for (let y = 0; y < height; y++) {
    rows.set(rgb.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }

  return rows;
}
