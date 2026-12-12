import { PDFDocument } from 'pdf-lib';
import type { EncodeParams } from '@core/target-size';
import { layoutPage, MARGIN_PT, type Paper } from './from-images';

/**
 * Pictures into one PDF that fits a byte limit.
 *
 * Image to PDF embeds each photo byte for byte, which is right until a form
 * says "one PDF, under 100 KB" and the phone photos are 3 MB each. Here every
 * picture is re-encoded as a JPEG at whatever quality and resolution the
 * target-size engine settles on, and the page layout stays exactly what Image
 * to PDF would have made, so the printed result is the same size either way.
 *
 * The starting resolution is capped at TARGET_DPI for the space the picture
 * gets on its page. A 12 MP photo printed 7 inches wide needs about 1,400
 * pixels across, not 4,000, and starting from the honest number leaves the
 * search its whole range to spend on quality.
 */

/** Sharp for print and for a clerk zooming in on a certificate; anything above it is invisible on the page. */
export const TARGET_DPI = 200;

export interface Picture {
  bitmap: CanvasImageSource;
  width: number;
  height: number;
}

/** The pixels worth keeping for a picture drawn `drawWidthPt` by `drawHeightPt` on its page. Never more than the source has. */
export function basePixels(width: number, height: number, drawWidthPt: number, drawHeightPt: number): { width: number; height: number } {
  const wanted = Math.round((drawWidthPt / 72) * TARGET_DPI);
  const ratio = Math.min(1, wanted / width, Math.round((drawHeightPt / 72) * TARGET_DPI) / height);
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

/** How sharp a picture prints: its pixels across, over the inches it spans on the page. */
export function effectiveDpi(pixelsAcross: number, drawWidthPt: number): number {
  return Math.round(pixelsAcross / (drawWidthPt / 72));
}

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('This browser could not encode the picture as a JPEG.'));
          return;
        }
        blob.arrayBuffer().then((b) => resolve(new Uint8Array(b)), reject);
      },
      'image/jpeg',
      quality,
    );
  });
}

export interface ImagePdfEncoder {
  encode: (params: EncodeParams, signal: AbortSignal) => Promise<Uint8Array>;
  /** The lowest print resolution among the pages at a given scale, for an honest "readable?" line. */
  dpiAt: (scale: number) => number;
}

/** The `encode(params)` bridge the target-size engine searches over, for these pictures on this paper. */
export function makeImagePdfEncoder(pictures: readonly Picture[], paper: Paper): ImagePdfEncoder {
  const margin = paper === 'image' ? 0 : MARGIN_PT;
  const pages = pictures.map((p) => {
    const layout = layoutPage(p.width, p.height, paper, margin);
    return { picture: p, layout, base: basePixels(p.width, p.height, layout.draw.width, layout.draw.height) };
  });

  return {
    dpiAt: (scale) =>
      Math.min(...pages.map((p) => effectiveDpi(Math.max(1, Math.round(p.base.width * scale)), p.layout.draw.width))),
    async encode(params, signal) {
      const out = await PDFDocument.create();
      for (const { picture, layout, base } of pages) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(base.width * params.scale));
        canvas.height = Math.max(1, Math.round(base.height * params.scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D is unavailable in this browser.');
        // JPEG has no alpha: a transparent PNG would otherwise come out black.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(picture.bitmap, 0, 0, canvas.width, canvas.height);
        const jpeg = await toJpeg(canvas, params.quality);
        canvas.width = 0;
        canvas.height = 0;
        const image = await out.embedJpg(jpeg);
        out.addPage([layout.width, layout.height]).drawImage(image, layout.draw);
      }
      return out.save();
    },
  };
}
