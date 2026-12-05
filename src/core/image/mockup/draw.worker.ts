import { serve } from '../../workers/once';
import { render, type SceneRequest, type Surface } from './draw';

/** Paints and encodes one scene off the main thread. In: SceneRequest. Out: the Blob. */
serve<SceneRequest, Blob>(async (req) => {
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
