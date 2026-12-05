// @vitest-environment node
// pdf.js reads the PDF back the way a viewer would, which is the honest test
// that the text is real, selectable text in reading order. It needs the node
// environment: under jsdom it reaches for DOMMatrix at import.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { convertDocx, docxPdfName, MAX_DOCX_BYTES } from './convert';
import { readDocx } from './read';
import { buildBlocksPdf } from '../markdown/pdf';

type Pdfjs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: Pdfjs;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
});

const FIXTURE = new Uint8Array(readFileSync('tests/e2e/fixtures/sample.docx'));

/** Each page's text, as one string in the order a viewer extracts it. */
async function pageText(bytes: Uint8Array): Promise<string[]> {
  const task = pdfjs.getDocument({ data: bytes.slice() });
  const doc = await task.promise;
  const out: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const content = await (await doc.getPage(p)).getTextContent();
    out.push(content.items.map((i) => ('str' in i ? i.str : '')).join(' ').replace(/\s+/g, ' '));
  }
  await task.destroy();
  return out;
}

describe('sample.docx to PDF', () => {
  it('reads back as selectable text in document order', async () => {
    const content = await readDocx(FIXTURE);
    const pdf = await buildBlocksPdf(content.blocks, { paper: 'a4' });
    const [text, ...rest] = await pageText(pdf.bytes);
    expect(rest).toEqual([]);
    const order = [
      'Quarterly Garden Report',
      'Summary',
      'bigger than planned',
      'earlier than usual',
      'the plot map',
      'Tomatoes',
      'Beans',
      'Water the beds',
      'Check the drip line',
      'Pick the ripe ones',
      'Crop',
      'Kilos',
      'Apples',
      '30',
      'Pears',
      '12',
      'End of report.',
    ];
    let at = 0;
    for (const s of order) {
      const found = text!.indexOf(s, at);
      expect(found, `"${s}" after position ${at} in: ${text}`).toBeGreaterThanOrEqual(0);
      at = found + s.length;
    }
  });

  it('converts through the worker entry with the reader and engine counts combined', async () => {
    const out = await convertDocx({ bytes: FIXTURE, paper: 'letter', pageNumbers: true, name: 'sample.docx' });
    expect(out.pages).toBe(1);
    expect(out.unsupported).toEqual([]);
    expect(out.skippedPictures).toBe(0);
    expect(out.notes).toEqual([]);
    expect(out.name).toBe('sample.pdf');
    const task = pdfjs.getDocument({ data: out.bytes.slice() });
    const doc = await task.promise;
    const page = await doc.getPage(1);
    expect(page.view[2]).toBe(612);
    const meta = await doc.getMetadata();
    expect((meta.info as { Title?: string }).Title).toBe('Quarterly Garden Report');
    await task.destroy();
  });

  it('refuses a file over the size cap without reading it', async () => {
    const big = new Uint8Array(MAX_DOCX_BYTES + 1);
    await expect(convertDocx({ bytes: big, paper: 'a4', pageNumbers: true, name: 'big.docx' })).rejects.toThrow(/50 MB/);
  });
});

describe('docxPdfName', () => {
  it('swaps the Word extension for .pdf', () => {
    expect(docxPdfName('Report final.docx')).toBe('Report final.pdf');
    expect(docxPdfName('macro.DOCM')).toBe('macro.pdf');
  });

  it('strips characters a filesystem refuses and falls back when nothing is left', () => {
    expect(docxPdfName('a:b*c.docx')).toBe('abc.pdf');
    expect(docxPdfName('.docx')).toBe('document.pdf');
  });
});
