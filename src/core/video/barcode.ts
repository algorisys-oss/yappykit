/**
 * Movie Barcode: a whole video squeezed into one image, one column per moment.
 *
 * One engine pass samples `columns` frames evenly across the video, shrinks
 * each to a single column (or a single pixel, for flat stripes) and writes
 * them back to back as raw RGB, so there is one small output file and no
 * image encoding in the engine. The page lays the columns out and scales the
 * strip to the size asked for.
 */
export type BarcodeMode = 'frames' | 'stripes';

/** Height each frame is shrunk to in frames mode; the page stretches it to the output height. */
export const SAMPLE_HEIGHT = 270;

export const BARCODE_SIZES = [
  { value: 'wallpaper', label: 'Desktop wallpaper', width: 1920, height: 1080 },
  { value: 'banner', label: 'Wide banner', width: 3000, height: 1000 },
  { value: 'square', label: 'Square', width: 1200, height: 1200 },
  { value: 'phone', label: 'Phone wallpaper', width: 1080, height: 1920 },
] as const;
export type BarcodeSize = (typeof BARCODE_SIZES)[number]['value'];

export function barcodeArgs(o: { input: string; duration: number; columns: number; mode: BarcodeMode }): string[] {
  const h = o.mode === 'frames' ? SAMPLE_HEIGHT : 1;
  return [
    '-i', o.input,
    '-vf', `fps=${o.columns}/${o.duration.toFixed(3)},scale=1:${h}:flags=area`,
    '-frames:v', String(o.columns),
    '-an', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
    'out-strip.rgb',
  ];
}

/** Raw RGB frames, each 1 x `height`, as an RGBA image with one column per frame. */
export function stripToRgba(bytes: Uint8Array, height: number): { width: number; height: number; data: Uint8ClampedArray } {
  const frame = height * 3;
  const width = Math.floor(bytes.length / frame);
  const data = new Uint8ClampedArray(width * height * 4);
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      const s = x * frame + y * 3, d = (y * width + x) * 4;
      data[d] = bytes[s]!; data[d + 1] = bytes[s + 1]!; data[d + 2] = bytes[s + 2]!; data[d + 3] = 255;
    }
  }
  return { width, height, data };
}
