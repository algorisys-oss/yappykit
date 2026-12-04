/**
 * The pixel buffer every effect reads and writes: RGBA, 8 bits a channel,
 * rows top to bottom, the same layout as ImageData. Keeping it a plain object
 * rather than ImageData lets the effects run in tests (no DOM) and in a worker,
 * and lets the buffer be transferred instead of copied.
 */
export interface Raster {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export function rasterOf(width: number, height: number, values: ArrayLike<number>): Raster {
  if (values.length !== width * height * 4) throw new Error(`Expected ${width * height * 4} values, got ${values.length}`);
  return { width, height, data: Uint8ClampedArray.from(values) };
}

/** An empty raster of the same size, for an effect to write into. */
export function blankLike(r: Raster): Raster {
  return { width: r.width, height: r.height, data: new Uint8ClampedArray(r.data.length) };
}
