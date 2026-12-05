import { serve } from '../workers/once';
import { checkSheet, paintSheet, type SheetRequest } from './sprite-pack';

/** Paints and encodes the sprite sheet off the main thread. In: SheetRequest. Out: a PNG Blob. */
serve<SheetRequest, Blob>(async (r) => {
  const bad = checkSheet(r.packed);
  if (bad) throw new Error(bad);
  const canvas = new OffscreenCanvas(r.packed.width, r.packed.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  paintSheet(ctx, r);
  return canvas.convertToBlob({ type: 'image/png' });
});
