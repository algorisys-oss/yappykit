import { describe, it, expect } from 'vitest';
import { PDFDocument, PDFName, PDFDict, PDFArray, PDFRawStream, decodePDFRawStream, degrees } from 'pdf-lib';
import { applyEdits, inspectPdf, editedName } from './apply';
import type { Item } from './model';

/** A 1 x 1 PNG, enough for pdf-lib to embed. */
const PNG = new Uint8Array(
  Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'),
);

/** Three pages told apart by width: 300, 400 and 500 points. */
async function source(rotateLast = 0): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const w of [300, 400, 500]) doc.addPage([w, 700]);
  if (rotateLast) doc.getPage(2).setRotation(degrees(rotateLast));
  doc.setTitle('Keep me');
  return doc.save();
}

/** Everything drawn on a page, as content-stream text. */
async function content(bytes: Uint8Array, index: number): Promise<string> {
  const doc = await PDFDocument.load(bytes);
  const contents = doc.getPage(index).node.Contents();
  const streams = contents instanceof PDFArray ? contents.asArray().map((r) => doc.context.lookup(r)) : [contents];
  return streams
    .map((s) => (s instanceof PDFRawStream ? new TextDecoder().decode(decodePDFRawStream(s).decode()) : ''))
    .join('\n');
}

const rect = { x: 0.1, y: 0.1, w: 0.5, h: 0.2 };

/** pdf-lib writes shown text as a hex string. */
const shown = (s: string) => `<${[...s].map((c) => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).join('')}> Tj`;
/** A closed path, stroked: how pdf-lib draws a rectangle outline. */
const OUTLINE = /h\nS\n/;

describe('applyEdits', () => {
  it('draws every kind of mark into the page it belongs to', async () => {
    const items: Item[] = [
      { id: 1, page: 1, kind: 'text', rect, text: 'Approved', size: 14, color: 'blue' },
      { id: 2, page: 1, kind: 'highlight', rect },
      { id: 3, page: 1, kind: 'rect', rect, color: 'red' },
      { id: 4, page: 1, kind: 'arrow', rect, color: 'red', from: 'bl' },
      { id: 5, page: 1, kind: 'ink', rect, color: 'black', strokes: [[{ x: 0, y: 0 }, { x: 1, y: 1 }]] },
      { id: 6, page: 1, kind: 'image', rect, image: 'sig' },
    ];
    const out = await applyEdits({ bytes: await source(), items, images: { sig: PNG } });
    expect(out.pages).toBe(3);
    expect(out.missing).toEqual([]);

    const drawn = await content(out.bytes, 1);
    expect(drawn).toContain(shown('Approved'));
    expect(drawn).toMatch(OUTLINE);
    expect(drawn).toMatch(/ Do\b/);
    expect(await content(out.bytes, 0)).not.toContain(' Tj');

    const doc = await PDFDocument.load(out.bytes);
    const res = doc.getPage(1).node.Resources()!;
    const gs = res.lookup(PDFName.of('ExtGState'), PDFDict);
    const multiplies = gs.values().some((v) => String((doc.context.lookup(v) as PDFDict).get(PDFName.of('BM'))) === '/Multiply');
    expect(multiplies).toBe(true);
    expect(doc.getTitle()).toBe('Keep me');
  });

  it('draws on a rotated page through a matrix, so the mark is upright as the reader sees it', async () => {
    const items: Item[] = [{ id: 1, page: 2, kind: 'text', rect, text: 'Hi', size: 12, color: 'black' }];
    const out = await applyEdits({ bytes: await source(90), items, images: {} });
    // Page 3 is 500 x 700 turned 90 degrees: seen points map through [0 1 -1 0 500 0].
    expect(await content(out.bytes, 2)).toMatch(/0 1 -1 0 500 0 cm/);
  });

  it('wraps a text box to its width and reports what the font cannot draw', async () => {
    const items: Item[] = [{ id: 1, page: 0, kind: 'text', rect: { x: 0, y: 0, w: 0.2, h: 0.1 }, text: 'one two three four ₹', size: 12, color: 'black' }];
    const out = await applyEdits({ bytes: await source(), items, images: {} });
    const drawn = await content(out.bytes, 0);
    // 60 points wide: "one two" fits on a line, "one two three" does not.
    expect(drawn).toContain(shown('one two'));
    expect(drawn).not.toContain(shown('one two three'));
    expect(out.missing).toEqual(['₹']);
  });

  it('reorders, turns and drops pages, and the marks go with their page', async () => {
    const items: Item[] = [{ id: 1, page: 2, kind: 'rect', rect, color: 'red' }];
    const out = await applyEdits({
      bytes: await source(),
      items,
      images: {},
      pages: [
        { from: 2, rotate: 90 },
        { from: 0, rotate: 0 },
      ],
    });
    const doc = await PDFDocument.load(out.bytes);
    expect(out.pages).toBe(2);
    expect(doc.getPages().map((p) => p.getWidth())).toEqual([500, 300]);
    expect(doc.getPage(0).getRotation().angle).toBe(90);
    expect(await content(out.bytes, 0)).toMatch(OUTLINE);
  });

  it('adds a turn to the rotation a page already had', async () => {
    const out = await applyEdits({ bytes: await source(270), items: [], images: {}, pages: [{ from: 2, rotate: 180 }] });
    const doc = await PDFDocument.load(out.bytes);
    expect(doc.getPage(0).getRotation().angle).toBe(90);
  });

  it('refuses to drop every page', async () => {
    await expect(applyEdits({ bytes: await source(), items: [], images: {}, pages: [] })).rejects.toThrow(/at least one page/);
  });

  it('refuses a file that is not a PDF', async () => {
    await expect(applyEdits({ bytes: new Uint8Array([1, 2, 3]), items: [], images: {} })).rejects.toThrow(/not a readable PDF/);
  });
});

describe('inspectPdf', () => {
  it('counts the pages', async () => {
    expect(await inspectPdf(await source())).toEqual({ pages: 3, hasFormFields: false });
  });
});

describe('editedName', () => {
  it('names the file after the source and the tool', () => {
    expect(editedName('report.pdf', 'pdf-sign')).toBe('report-pdf-sign.pdf');
    expect(editedName('Scan.PDF', 'pdf-annotate')).toBe('Scan-pdf-annotate.pdf');
  });
});
