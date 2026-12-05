import { serve } from '../workers/once';
import { checkPlaceholderSize, paintPlaceholder, type PlaceholderRequest } from './placeholder';

/** Paints and encodes one placeholder off the main thread. In: PlaceholderRequest. Out: the image Blob. */
serve<PlaceholderRequest, Blob>(async (r) => {
  const bad = checkPlaceholderSize(r.spec.w, r.spec.h);
  if (bad) throw new Error(bad);
  const canvas = new OffscreenCanvas(r.spec.w, r.spec.h);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  paintPlaceholder(ctx, r.spec);
  return canvas.convertToBlob({ type: r.type, quality: 0.92 });
});
