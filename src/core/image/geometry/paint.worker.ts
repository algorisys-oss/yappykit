import { serve } from '../../workers/once';
import { render, type RenderRequest, type RenderResult, type Surface } from './paint';

/** Paints and encodes geometry plans off the main thread. In: RenderRequest. Out: Blobs (and a ZIP). */
serve<RenderRequest, RenderResult>(async (req) => {
  try {
    return await render(req, (w, h): Surface<ImageBitmap> => {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
      return { ctx: ctx as never, toBlob: (type, quality) => canvas.convertToBlob({ type, quality }) };
    });
  } finally {
    for (const b of req.bitmaps) b.close();
  }
});
