import { serve } from '../../workers/once';
import { renderSheets, type SheetRequest, type SheetResult } from './contact-render';

/** Paints and encodes contact sheet pages off the main thread. The thumbnails arrive by transfer and are closed here. */
serve<SheetRequest<ImageBitmap>, SheetResult>(async (req) => {
  try {
    return await renderSheets(req, (w, h) => {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
      return { ctx: ctx as never, toBlob: (type, quality) => canvas.convertToBlob({ type, quality }) };
    });
  } finally {
    for (const i of req.items) i.image.close();
  }
});
