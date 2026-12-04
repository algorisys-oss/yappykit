/**
 * A business document as PDF bytes, with pdf-lib.
 *
 * ./layout decides where everything goes; this only measures text with the
 * real fonts and draws what the layout returns. Helvetica and Helvetica Bold
 * are two of the 14 fonts every PDF reader carries, so nothing is embedded and
 * a one-page invoice comes out at a few kilobytes. See ./encode for what those
 * fonts cannot draw and how that is reported.
 *
 * Runs in ./pdf.worker on the tool pages: a long document takes more than a
 * frame or two, and the form should keep answering while it is made.
 */
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { layoutDoc, type Tone } from './layout';
import { docFileName, type BusinessDoc } from './model';

export interface DocPdf {
  bytes: Uint8Array;
  pages: number;
  /** Characters printed as "?" because the fonts lack them. */
  missing: string[];
  /** The currency symbol could not be drawn, so its ISO code was printed. */
  currencyAsCode: boolean;
}

/** Grey rather than black for labels and rules: they recede on screen and on a mono laser printer alike. */
const TONE: Record<Tone, ReturnType<typeof rgb>> = {
  ink: rgb(0.1, 0.11, 0.13),
  soft: rgb(0.42, 0.45, 0.5),
};
const RULE_SOFT = rgb(0.8, 0.82, 0.85);

export async function buildDocPdf(doc: BusinessDoc): Promise<DocPdf> {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const layout = layoutDoc(doc, (text, size, isBold) => (isBold ? bold : regular).widthOfTextAtSize(text, size));

  for (const ops of layout.pages) {
    const page = pdf.addPage([layout.width, layout.height]);
    for (const op of ops) {
      if (op.t === 'text') {
        page.drawText(op.text, { x: op.x, y: op.y, size: op.size, font: op.bold ? bold : regular, color: TONE[op.tone] });
      } else {
        page.drawLine({
          start: { x: op.x1, y: op.y },
          end: { x: op.x2, y: op.y },
          thickness: op.weight,
          color: op.tone === 'soft' ? RULE_SOFT : TONE.ink,
        });
      }
    }
  }

  // pdf-lib writes metadata as UTF-16, so the title keeps the characters the
  // page itself had to replace.
  pdf.setTitle(docFileName(doc).replace(/\.pdf$/, ''));
  pdf.setProducer('YappyKit');
  pdf.setCreator('YappyKit');

  return {
    bytes: await pdf.save(),
    pages: layout.pages.length,
    missing: layout.missing,
    currencyAsCode: layout.currencyAsCode,
  };
}
