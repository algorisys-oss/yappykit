import { serve } from '../../workers/once';
import { extractImages, type PdfImages } from './extract';
import type { Raster } from '../../image/pixels/raster';

export interface ExtractRequest {
  bytes: Uint8Array;
  name: string;
}

async function png(r: Raster): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(r.width, r.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface for the picture.');
  ctx.putImageData(new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height), 0, 0);
  return new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
}

/** Reads one PDF's pictures off the main thread, writing raw ones as PNG. Out: each file's bytes, transferred. */
serve<ExtractRequest, PdfImages>(
  (r) => extractImages(r.bytes, r.name, png),
  (out) => out.images.map((i) => i.bytes.buffer as ArrayBuffer),
);
