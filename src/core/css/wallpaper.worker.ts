import { serve } from '../workers/once';
import { checkSize, paintWallpaper, type WallpaperRequest } from './wallpaper';

/** Paints one full-size wallpaper off the main thread. In: WallpaperRequest. Out: a PNG Blob. */
serve<WallpaperRequest, Blob>(async (r) => {
  checkSize(r.w, r.h);
  const canvas = new OffscreenCanvas(r.w, r.h);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  paintWallpaper(ctx, r);
  return canvas.convertToBlob({ type: 'image/png' });
});
