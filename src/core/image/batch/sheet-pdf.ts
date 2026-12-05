/**
 * Contact sheets as a printable PDF: one A4 page per sheet, each sheet drawn
 * at 300 dpi inside 10 mm margins so a home printer's unprintable edge never
 * clips a picture.
 *
 * The sheets arrive as JPEG, which pdf-lib embeds as it is without decoding
 * it, so building the PDF is cheap even for a long folder.
 */
import { PDFDocument } from 'pdf-lib';

const MM = 72 / 25.4;
const A4 = { w: 210 * MM, h: 297 * MM };
const MARGIN = 10 * MM;
const DPI = 300;

/** The sheet size in pixels that fills the printable part of an A4 page at 300 dpi. */
export const A4_SHEET = {
  width: Math.floor((190 / 25.4) * DPI),
  height: Math.floor((277 / 25.4) * DPI),
};

export async function sheetPdf(jpegs: readonly Uint8Array[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle('Contact sheet');
  for (const bytes of jpegs) {
    const image = await doc.embedJpg(bytes);
    const page = doc.addPage([A4.w, A4.h]);
    const scale = Math.min((A4.w - 2 * MARGIN) / image.width, (A4.h - 2 * MARGIN) / image.height);
    const h = image.height * scale;
    page.drawImage(image, { x: MARGIN, y: A4.h - MARGIN - h, width: image.width * scale, height: h });
  }
  return doc.save();
}
