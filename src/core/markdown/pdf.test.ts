import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, decodePDFRawStream } from 'pdf-lib';
import { buildBlocksPdf, buildMarkdownPdf, pdfName, titleOf, type PdfBlock } from './pdf';
import { parseMarkdown } from './parse';

/** Re-open what we produced: a PDF that pdf-lib cannot read is not a PDF. */
async function reopen(bytes: Uint8Array) {
  return PDFDocument.load(bytes);
}

describe('buildMarkdownPdf', () => {
  it('produces a readable one-page PDF for a short document', async () => {
    const out = await buildMarkdownPdf('# Title\n\nA short paragraph.', { paper: 'a4' });
    expect(out.pages).toBe(1);
    expect(out.unsupported).toEqual([]);
    const doc = await reopen(out.bytes);
    expect(doc.getPageCount()).toBe(1);
  });

  it('starts with the PDF signature', async () => {
    const out = await buildMarkdownPdf('hello', { paper: 'a4' });
    expect(new TextDecoder().decode(out.bytes.slice(0, 5))).toBe('%PDF-');
  });

  it('uses the requested paper size', async () => {
    const a4 = await reopen((await buildMarkdownPdf('x', { paper: 'a4' })).bytes);
    const letter = await reopen((await buildMarkdownPdf('x', { paper: 'letter' })).bytes);
    expect(a4.getPage(0).getSize().width).toBeCloseTo(595.28, 1);
    expect(a4.getPage(0).getSize().height).toBeCloseTo(841.89, 1);
    expect(letter.getPage(0).getSize().width).toBe(612);
    expect(letter.getPage(0).getSize().height).toBe(792);
  });

  it('paginates a long document', async () => {
    const long = Array.from({ length: 400 }, (_, i) => `Paragraph number ${i}.`).join('\n\n');
    const out = await buildMarkdownPdf(long, { paper: 'a4' });
    expect(out.pages).toBeGreaterThan(5);
    expect((await reopen(out.bytes)).getPageCount()).toBe(out.pages);
  });

  it('handles every block kind without throwing', async () => {
    const doc = [
      '# Heading one',
      '',
      'Body with **bold**, *italic*, `code` and a [link](https://example.test/a).',
      '',
      '## Heading two',
      '',
      '- bullet one',
      '- bullet two',
      '  - nested',
      '',
      '1. first',
      '2. second',
      '',
      '> A quotation.',
      '>',
      '> With two paragraphs.',
      '',
      '```js',
      'const x = 1;',
      '```',
      '',
      '---',
      '',
      '| Name | Qty | Price |',
      '| :- | -: | -: |',
      '| Apples | 3 | 1.20 |',
      '| Pears | 12 | 4.00 |',
    ].join('\n');
    const out = await buildMarkdownPdf(doc, { paper: 'a4' });
    expect(out.pages).toBeGreaterThanOrEqual(1);
    expect((await reopen(out.bytes)).getPageCount()).toBe(out.pages);
  });

  it('records a clickable link annotation, not just blue text', async () => {
    const out = await buildMarkdownPdf('See [docs](https://example.test/guide).', { paper: 'a4' });
    const doc = await reopen(out.bytes);
    const annots = doc.getPage(0).node.Annots();
    expect(annots?.size()).toBe(1);
    // Read the URI back out of the annotation rather than grepping the bytes:
    // pdf-lib writes compressed object streams, so the text is not in the clear.
    const dict = doc.context.lookup(annots!.get(0), PDFDict);
    const action = dict.lookup(PDFName.of('A'), PDFDict);
    expect(String(action.get(PDFName.of('URI')))).toContain('https://example.test/guide');
  });

  it('reports characters the built-in fonts cannot draw', async () => {
    const out = await buildMarkdownPdf('# 日本語\n\nMixed text 你好.', { paper: 'a4' });
    expect(out.unsupported.length).toBeGreaterThan(0);
    expect(out.unsupported).toContain('日');
    // It still produces a valid document rather than failing.
    expect((await reopen(out.bytes)).getPageCount()).toBe(out.pages);
  });

  it('keeps accented Latin text, which the built-in fonts do have', async () => {
    const out = await buildMarkdownPdf('Café, naïve, Straße, œuvre — “quoted”.', { paper: 'a4' });
    expect(out.unsupported).toEqual([]);
  });

  it('folds typographic characters with an ASCII equivalent', async () => {
    const out = await buildMarkdownPdf('a → b, x × y', { paper: 'a4' });
    expect(out.unsupported).toEqual([]);
  });

  it('does not run a very long word off the page', async () => {
    const url = 'https://example.test/' + 'a'.repeat(400);
    const out = await buildMarkdownPdf(`A link to ${url} inline.`, { paper: 'a4' });
    expect((await reopen(out.bytes)).getPageCount()).toBe(out.pages);
    expect(out.pages).toBe(1);
  });

  it('wraps a long code line instead of clipping it', async () => {
    const out = await buildMarkdownPdf('```\n' + 'x'.repeat(600) + '\n```', { paper: 'a4' });
    expect((await reopen(out.bytes)).getPageCount()).toBe(out.pages);
  });

  it('paginates a code block longer than a page', async () => {
    const body = Array.from({ length: 200 }, (_, i) => `line ${i}`).join('\n');
    const out = await buildMarkdownPdf('```\n' + body + '\n```', { paper: 'a4' });
    expect(out.pages).toBeGreaterThan(2);
    expect((await reopen(out.bytes)).getPageCount()).toBe(out.pages);
  });

  it('paginates a wide table', async () => {
    const rows = Array.from({ length: 120 }, (_, i) => `| row ${i} | some longer text here | ${i} |`);
    const md = ['| A | B | C |', '| - | - | - |', ...rows].join('\n');
    const out = await buildMarkdownPdf(md, { paper: 'a4' });
    expect(out.pages).toBeGreaterThan(1);
    expect((await reopen(out.bytes)).getPageCount()).toBe(out.pages);
  });

  it('numbers pages only when there is more than one', async () => {
    const one = await buildMarkdownPdf('short', { paper: 'a4' });
    expect(one.pages).toBe(1);
    const many = await buildMarkdownPdf(
      Array.from({ length: 300 }, (_, i) => `Para ${i}`).join('\n\n'),
      { paper: 'a4' },
    );
    expect(many.pages).toBeGreaterThan(1);
  });

  it('writes the title into the metadata', async () => {
    const out = await buildMarkdownPdf('# x', { paper: 'a4', title: 'My Report' });
    expect((await reopen(out.bytes)).getTitle()).toBe('My Report');
  });

  it('produces a valid document for empty input', async () => {
    const out = await buildMarkdownPdf('', { paper: 'a4' });
    expect(out.pages).toBe(1);
    expect((await reopen(out.bytes)).getPageCount()).toBe(1);
  });
});

describe('titleOf', () => {
  it('takes the first level-1 heading', () => {
    expect(titleOf('# Quarterly Report\n\nbody')).toBe('Quarterly Report');
  });

  it('ignores deeper headings', () => {
    expect(titleOf('## Not this\n\n# This one')).toBe('This one');
  });

  it('is empty when there is no heading', () => {
    expect(titleOf('just text')).toBe('');
  });

  it('strips inline formatting', () => {
    expect(titleOf('# A **bold** title')).toBe('A bold title');
  });
});

describe('pdfName', () => {
  it('uses the title when there is one', () => {
    expect(pdfName('notes.md', 'Quarterly Report')).toBe('Quarterly Report.pdf');
  });

  it('falls back to the filename without its extension', () => {
    expect(pdfName('README.md')).toBe('README.pdf');
    expect(pdfName('notes.markdown')).toBe('notes.pdf');
  });

  it('strips characters a filesystem refuses', () => {
    expect(pdfName('x.md', 'a/b:c*d?')).toBe('abcd.pdf');
  });

  it('falls back to a generic name when nothing is left', () => {
    expect(pdfName('.md', '///')).toBe('document.pdf');
  });
});

/* ---------------------------------------------------------- block entry */

const PNG = new Uint8Array(readFileSync('tests/e2e/fixtures/sample-64x48.png'));
const JPEG = new Uint8Array(readFileSync('tests/e2e/fixtures/exif-gps.jpg'));
const A4_TEXT_WIDTH = 595.28 - 72;
const A4_TEXT_HEIGHT = 841.89 - 72;

interface Drawn {
  page: number;
  width: number;
  height: number;
  x: number;
  y: number;
}

/** Every image placement, read back from the page content streams. */
async function images(bytes: Uint8Array): Promise<Drawn[]> {
  const doc = await PDFDocument.load(bytes);
  const out: Drawn[] = [];
  doc.getPages().forEach((page, i) => {
    const contents = page.node.Contents();
    if (!contents) return;
    const streams = contents instanceof PDFArray ? contents.asArray().map((r) => doc.context.lookup(r)) : [contents];
    for (const stream of streams) {
      const text = new TextDecoder().decode(decodePDFRawStream(stream as PDFRawStream).decode());
      // pdf-lib places a picture as a chain of `cm` operators (translate,
      // then scale) before `Do`; composing them gives where it landed.
      for (const m of text.matchAll(/q\n((?:[^Q]*?cm\n)+)\/\S+ Do/g)) {
        let [a, d, e, f] = [1, 1, 0, 0];
        for (const cm of m[1]!.matchAll(/([\d.-]+) 0 0 ([\d.-]+) ([\d.-]+) ([\d.-]+) cm/g)) {
          const [sa, sd, se, sf] = [+cm[1]!, +cm[2]!, +cm[3]!, +cm[4]!];
          e += a * se;
          f += d * sf;
          a *= sa;
          d *= sd;
        }
        out.push({ page: i + 1, width: a, height: d, x: e, y: f });
      }
    }
  });
  return out;
}

const para = (text: string): PdfBlock => ({ kind: 'paragraph', spans: [{ text }] });
const image = (width: number, height: number, bytes = PNG, format: 'png' | 'jpeg' = 'png'): PdfBlock => ({
  kind: 'image',
  bytes,
  format,
  width,
  height,
});

describe('buildBlocksPdf', () => {
  it('lays out a parsed Markdown tree the same as buildMarkdownPdf', async () => {
    const md = '# Title\n\n' + Array.from({ length: 120 }, (_, i) => `Para ${i}`).join('\n\n');
    const a = await buildMarkdownPdf(md, { paper: 'a4' });
    const b = await buildBlocksPdf(parseMarkdown(md), { paper: 'a4' });
    expect(b.pages).toBe(a.pages);
    expect(b.unsupported).toEqual(a.unsupported);
  });

  it('draws a picture at its Word size when it fits', async () => {
    const out = await buildBlocksPdf([para('Above.'), image(64, 48)], { paper: 'a4' });
    const [img] = await images(out.bytes);
    expect(img).toMatchObject({ page: 1, width: 64, height: 48, x: 36 });
    expect(out.skippedPictures).toBe(0);
  });

  it('never enlarges a small picture', async () => {
    const out = await buildBlocksPdf([image(20, 15)], { paper: 'a4' });
    expect((await images(out.bytes))[0]).toMatchObject({ width: 20, height: 15 });
  });

  it('scales a wide picture down to the text width, keeping its shape', async () => {
    const out = await buildBlocksPdf([image(1000, 500)], { paper: 'a4' });
    const [img] = await images(out.bytes);
    expect(img!.width).toBeCloseTo(A4_TEXT_WIDTH, 1);
    expect(img!.height).toBeCloseTo(A4_TEXT_WIDTH / 2, 1);
  });

  it('scales a picture taller than a page to fit one page', async () => {
    const out = await buildBlocksPdf([image(400, 4000)], { paper: 'a4' });
    const [img] = await images(out.bytes);
    expect(out.pages).toBe(1);
    expect(img!.height).toBeCloseTo(A4_TEXT_HEIGHT, 1);
    expect(img!.width).toBeCloseTo((A4_TEXT_HEIGHT * 400) / 4000, 1);
    expect(img!.y).toBeGreaterThanOrEqual(36 - 0.01);
  });

  it('moves a picture to a new page when it does not fit below the text', async () => {
    const text = Array.from({ length: 30 }, (_, i) => para(`Line ${i}`));
    const out = await buildBlocksPdf([...text, image(300, 500)], { paper: 'a4' });
    const [img] = await images(out.bytes);
    expect(out.pages).toBe(2);
    expect(img!.page).toBe(2);
    expect(img!.y + img!.height).toBeCloseTo(841.89 - 36, 1);
  });

  it('draws JPEG pictures too', async () => {
    const out = await buildBlocksPdf([image(8, 8, JPEG, 'jpeg')], { paper: 'letter' });
    expect(await images(out.bytes)).toHaveLength(1);
  });

  it('skips a picture whose bytes cannot be read, and counts it', async () => {
    const out = await buildBlocksPdf([image(50, 50, new Uint8Array([1, 2, 3]))], { paper: 'a4' });
    expect(await images(out.bytes)).toHaveLength(0);
    expect(out.skippedPictures).toBe(1);
  });

  it('starts a new page at a page break', async () => {
    const out = await buildBlocksPdf([para('One'), { kind: 'pagebreak' }, para('Two')], { paper: 'a4' });
    expect(out.pages).toBe(2);
  });

  it('does not leave an empty page for a break at the top of a page', async () => {
    const out = await buildBlocksPdf([{ kind: 'pagebreak' }, para('One')], { paper: 'a4' });
    expect(out.pages).toBe(1);
  });
});
