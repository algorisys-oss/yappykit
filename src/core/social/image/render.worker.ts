import { serve } from '../../workers/once';
import { renderScenes, type Ctx2D, type RenderRequest, type RenderResult } from './paint';

/** Paints and encodes social images at full size off the main thread. In: RenderRequest. Out: Blobs. */
function offscreen(w: number, h: number) {
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  return { canvas, ctx: ctx as unknown as Ctx2D<CanvasImageSource> };
}

serve<RenderRequest<CanvasImageSource>, RenderResult>(async (req) => {
  try {
    return await renderScenes(
      req,
      (w, h) => {
        const { canvas, ctx } = offscreen(w, h);
        return {
          ctx,
          toBlob: (type, quality) => canvas.convertToBlob({ type, quality }),
          release: () => {
            canvas.width = 0;
            canvas.height = 0;
          },
        };
      },
      offscreen,
    );
  } finally {
    for (const b of req.images) (b as ImageBitmap).close();
  }
});
