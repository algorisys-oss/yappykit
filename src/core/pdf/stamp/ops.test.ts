// @vitest-environment node
// pdf.js reads the output back the way a viewer would, which is the only honest
// test of "lands upright and inside the visible area". It needs the node
// environment: under jsdom it reaches for DOMMatrix at import.
import { describe, it, expect, beforeAll } from 'vitest';
import { PDFDocument, StandardFonts, degrees } from 'pdf-lib';
import { inspectPdf, applyJob, handleStamp, type StampJob } from './ops';
import { PdfReadError } from '../merge';

type Pdfjs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: Pdfjs;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
});

const A4: [number, number] = [595.28, 841.89];

/** A document with "Page N" near the top-left of each page, as drawn in user space. */
async function source(opts: { pages?: number; rotations?: number[]; crop?: [number, number, number, number]; size?: [number, number] } = {}) {
  const doc = await PDFDocument.create();
  doc.setTitle('Sample Report');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const n = opts.pages ?? 4;
  for (let i = 0; i < n; i++) {
    const page = doc.addPage(opts.size ?? A4);
    page.drawText(`Page ${i + 1}`, { x: 72, y: page.getHeight() - 72, size: 24, font });
    const r = opts.rotations?.[i];
    if (r) page.setRotation(degrees(r));
    if (opts.crop) page.setCropBox(...opts.crop);
  }
  return doc.save();
}

interface Seen {
  str: string;
  /** Baseline origin on the displayed page, in points from its top-left. */
  x: number;
  y: number;
  /** The text runs left to right along the screen. */
  upright: boolean;
  /** Angle of the text on screen, anticlockwise, in degrees. */
  angle: number;
}

interface Shown {
  width: number;
  height: number;
  items: Seen[];
}

/** What a viewer shows on each page: its displayed size and where each string sits. */
async function look(bytes: Uint8Array): Promise<Shown[]> {
  const task = pdfjs.getDocument({ data: bytes.slice() });
  const doc = await task.promise;
  const out: Shown[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const items: Seen[] = [];
    for (const raw of content.items) {
      if (!('str' in raw) || raw.str.trim() === '') continue;
      const m = pdfjs.Util.transform(vp.transform, raw.transform);
      // Viewport y runs down, so an anticlockwise angle on screen is -atan2(b, a).
      const angle = ((Math.round((-Math.atan2(m[1], m[0]) * 180) / Math.PI) % 360) + 360) % 360;
      items.push({ str: raw.str, x: m[4], y: m[5], upright: angle === 0, angle });
    }
    out.push({ width: vp.width, height: vp.height, items });
  }
  await task.destroy();
  return out;
}

const find = (page: Shown, str: string) => page.items.find((i) => i.str === str);

const numbers: StampJob = { kind: 'page-numbers', format: 'page-of', position: 'bottom-center', start: 1, skipFirst: false };

describe('inspectPdf', () => {
  it('reports the pages as a viewer shows them, after rotation and crop', async () => {
    const info = await inspectPdf(await source({ pages: 2, rotations: [0, 90], crop: [0, 0, 400, 500] }));
    expect(info.pageCount).toBe(2);
    expect(info.title).toBe('Sample Report');
    expect(info.pages[0]).toEqual({ width: 400, height: 500, rotation: 0 });
    expect(info.pages[1]).toEqual({ width: 500, height: 400, rotation: 90 });
  });

  it('refuses an encrypted file with the reason the page explains', async () => {
    // pdf-lib cannot encrypt; a trailer /Encrypt entry is detected the same
    // way as real encryption (see merge.test.ts).
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.context.trailerInfo.Encrypt = doc.context.obj({ Filter: 'Standard', V: 1, R: 2, P: -1 });
    await expect(inspectPdf(await doc.save())).rejects.toMatchObject({ reason: 'encrypted' });
  });

  it('refuses a file that is not a PDF', async () => {
    await expect(inspectPdf(new TextEncoder().encode('hello'))).rejects.toBeInstanceOf(PdfReadError);
  });
});

describe('page numbers', () => {
  it('numbers every page, upright and at the bottom centre, whatever the page rotation', async () => {
    const out = await applyJob(await source({ rotations: [0, 90, 180, 270] }), numbers);
    expect(out.pages).toBe(4);
    const shown = await look(out.bytes);
    shown.forEach((page, i) => {
      const label = find(page, `Page ${i + 1} of 4`);
      expect(label, `page ${i + 1}`).toBeDefined();
      expect(label!.upright, `page ${i + 1} upright`).toBe(true);
      // Near the bottom edge, and roughly centred across.
      expect(page.height - label!.y).toBeGreaterThan(10);
      expect(page.height - label!.y).toBeLessThan(40);
      expect(Math.abs(label!.x + 30 - page.width / 2)).toBeLessThan(15);
    });
  });

  it('keeps the original page text', async () => {
    const shown = await look((await applyJob(await source(), numbers)).bytes);
    expect(find(shown[2]!, 'Page 3')).toBeDefined();
  });

  it('places the number inside a CropBox that is smaller than the page', async () => {
    const out = await applyJob(await source({ pages: 1, crop: [100, 100, 300, 400] }), { ...numbers, position: 'bottom-right' });
    const [page] = await look(out.bytes);
    expect(page!.width).toBe(300);
    const label = find(page!, 'Page 1 of 1')!;
    expect(label.x).toBeGreaterThan(200);
    expect(label.x).toBeLessThan(300);
    expect(label.y).toBeLessThan(400);
    expect(label.y).toBeGreaterThan(360);
  });

  it('skips a cover and counts from the next page', async () => {
    const shown = await look((await applyJob(await source(), { ...numbers, skipFirst: true })).bytes);
    expect(shown[0]!.items.map((i) => i.str)).toEqual(['Page 1']);
    expect(find(shown[1]!, 'Page 1 of 3')).toBeDefined();
    expect(find(shown[3]!, 'Page 3 of 3')).toBeDefined();
  });

  it('can make one page alone, for the preview', async () => {
    const out = await applyJob(await source(), numbers, 2);
    expect(out.pages).toBe(4);
    const shown = await look(out.bytes);
    expect(shown).toHaveLength(1);
    expect(find(shown[0]!, 'Page 3 of 4')).toBeDefined();
  });
});

describe('Bates numbers', () => {
  it('stamps a padded number on each page', async () => {
    const job: StampJob = { kind: 'bates', prefix: 'ABC', digits: 6, suffix: '', start: 1, position: 'bottom-right' };
    const shown = await look((await applyJob(await source(), job)).bytes);
    expect(find(shown[0]!, 'ABC000001')).toBeDefined();
    expect(find(shown[3]!, 'ABC000004')).toBeDefined();
  });
});

describe('header and footer', () => {
  const job: StampJob = {
    kind: 'header-footer',
    header: ['{title}', '', '{date}'],
    footer: ['', 'Page {page} of {pages}', ''],
    date: '5 December 2026',
    title: 'Sample Report',
  };

  it('fills the tokens and puts the header at the top, the footer at the bottom', async () => {
    const shown = await look((await applyJob(await source({ rotations: [90, 0, 0, 0] }), job)).bytes);
    const page = shown[0]!;
    const title = find(page, 'Sample Report')!;
    const date = find(page, '5 December 2026')!;
    const footer = find(page, 'Page 1 of 4')!;
    expect(title.upright && date.upright && footer.upright).toBe(true);
    expect(title.y).toBeLessThan(50);
    expect(title.x).toBeLessThan(50);
    expect(date.x).toBeGreaterThan(page.width / 2);
    expect(footer.y).toBeGreaterThan(page.height - 40);
  });

  it('prints ? for a character the built-in font lacks, rather than failing', async () => {
    const shown = await look(
      (await applyJob(await source({ pages: 1 }), { ...job, header: ['Price ₹500', '', ''] })).bytes,
    );
    expect(find(shown[0]!, 'Price ?500')).toBeDefined();
  });
});

describe('date stamp', () => {
  it('stamps the given text at the chosen corner', async () => {
    const job: StampJob = { kind: 'add-date', text: 'Received 5 December 2026', position: 'top-right', firstOnly: false };
    const [page] = await look((await applyJob(await source({ pages: 1 }), job)).bytes);
    const label = find(page!, 'Received 5 December 2026')!;
    expect(label.y).toBeLessThan(45);
    expect(label.x).toBeGreaterThan(page!.width / 2);
  });
});

describe('date stamp on the first page only', () => {
  it('leaves the other pages alone', async () => {
    const job: StampJob = { kind: 'add-date', text: '2026-12-05', position: 'top-right', firstOnly: true };
    const shown = await look((await applyJob(await source({ pages: 2 }), job)).bytes);
    expect(find(shown[0]!, '2026-12-05')).toBeDefined();
    expect(find(shown[1]!, '2026-12-05')).toBeUndefined();
  });
});

describe('watermark', () => {
  it('runs corner to corner across the displayed page, centred', async () => {
    const job: StampJob = { kind: 'watermark', text: 'DRAFT', diagonal: true, opacity: 0.3, share: 0.8 };
    const [page] = await look((await applyJob(await source({ pages: 1, rotations: [90] }), job)).bytes);
    const mark = find(page!, 'DRAFT')!;
    const expected = Math.round((Math.atan2(page!.height, page!.width) * 180) / Math.PI);
    expect(mark.angle).toBe(expected);
  });

  it('can lie flat', async () => {
    const job: StampJob = { kind: 'watermark', text: 'CONFIDENTIAL', diagonal: false, opacity: 0.15, share: 0.5 };
    const [page] = await look((await applyJob(await source({ pages: 1 }), job)).bytes);
    const mark = find(page!, 'CONFIDENTIAL')!;
    expect(mark.upright).toBe(true);
    expect(Math.abs(mark.y - page!.height / 2)).toBeLessThan(60);
  });
});

describe('margins', () => {
  it('grows the page and moves the content without scaling it', async () => {
    const job: StampJob = { kind: 'margins', margins: { top: 10, right: 0, bottom: 0, left: 50 }, mirror: false };
    const before = await look(await source({ pages: 1 }));
    const [after] = await look((await applyJob(await source({ pages: 1 }), job)).bytes);
    expect(after!.width).toBeCloseTo(A4[0] + 50, 2);
    expect(after!.height).toBeCloseTo(A4[1] + 10, 2);
    const a = find(before[0]!, 'Page 1')!;
    const b = find(after!, 'Page 1')!;
    expect(b.x - a.x).toBeCloseTo(50, 2);
    expect(b.y - a.y).toBeCloseTo(10, 2);
  });

  it('mirrors the binding margin on even pages', async () => {
    const job: StampJob = { kind: 'margins', margins: { top: 0, right: 0, bottom: 0, left: 50 }, mirror: true };
    const shown = await look((await applyJob(await source({ pages: 2 }), job)).bytes);
    expect(find(shown[0]!, 'Page 1')!.x).toBeCloseTo(122, 1);
    expect(find(shown[1]!, 'Page 2')!.x).toBeCloseTo(72, 1);
    expect(shown[1]!.width).toBeCloseTo(A4[0] + 50, 2);
  });

  it('grows a cropped page from what showed, and keeps its boxes together', async () => {
    const job: StampJob = { kind: 'margins', margins: { top: 0, right: 0, bottom: 0, left: 50 }, mirror: false };
    const out = await applyJob(await source({ pages: 1, crop: [100, 100, 300, 400] }), job);
    const [page] = (await PDFDocument.load(out.bytes)).getPages();
    expect(page!.getMediaBox()).toEqual({ x: 50, y: 100, width: 350, height: 400 });
    expect(page!.getCropBox()).toEqual({ x: 50, y: 100, width: 350, height: 400 });
  });

  it('adds the displayed top margin at the displayed top of a rotated page', async () => {
    const job: StampJob = { kind: 'margins', margins: { top: 40, right: 0, bottom: 0, left: 0 }, mirror: false };
    const before = await look(await source({ pages: 1, rotations: [90] }));
    const [after] = await look((await applyJob(await source({ pages: 1, rotations: [90] }), job)).bytes);
    expect(after!.height).toBeCloseTo(before[0]!.height + 40, 2);
    expect(after!.width).toBeCloseTo(before[0]!.width, 2);
  });
});

describe('resize', () => {
  it('scales A4 pages onto Letter, keeping the text as text', async () => {
    const out = await applyJob(await source({ pages: 2 }), { kind: 'resize', paper: 'letter' });
    const shown = await look(out.bytes);
    expect(shown[0]!.width).toBeCloseTo(612, 2);
    expect(shown[0]!.height).toBeCloseTo(792, 2);
    expect(find(shown[1]!, 'Page 2')).toBeDefined();
    expect(find(shown[1]!, 'Page 2')!.upright).toBe(true);
  });

  it('draws a rotated page the way a viewer showed it', async () => {
    const bytes = await source({ pages: 1, rotations: [90] });
    const [before] = await look(bytes);
    const [page] = await look((await applyJob(bytes, { kind: 'resize', paper: 'a4' })).bytes);
    // Shown landscape before, so the A4 sheet is landscape too, and the text
    // keeps the angle it was shown at.
    expect(page!.width).toBeCloseTo(841.89, 2);
    expect(find(page!, 'Page 1')!.angle).toBe(find(before!, 'Page 1')!.angle);
    expect(find(page!, 'Page 1')!.x).toBeCloseTo(find(before!, 'Page 1')!.x, 1);
  });
});

describe('crop', () => {
  it('sets the CropBox on the chosen pages only and keeps the page itself', async () => {
    const job: StampJob = { kind: 'crop', margins: { top: 100, right: 50, bottom: 20, left: 30 }, pages: [2] };
    const out = await applyJob(await source({ pages: 2 }), job);
    const doc = await PDFDocument.load(out.bytes);
    const [p1, p2] = doc.getPages();
    expect(p1!.getCropBox()).toEqual(p1!.getMediaBox());
    expect(p2!.getMediaBox()).toEqual({ x: 0, y: 0, width: A4[0], height: A4[1] });
    const crop = p2!.getCropBox();
    expect(crop.x).toBeCloseTo(30, 4);
    expect(crop.y).toBeCloseTo(20, 4);
    expect(crop.width).toBeCloseTo(A4[0] - 80, 4);
    expect(crop.height).toBeCloseTo(A4[1] - 120, 4);
  });

  it('refuses margins that leave nothing of a page', async () => {
    const job: StampJob = { kind: 'crop', margins: { top: 500, right: 0, bottom: 500, left: 0 }, pages: [1] };
    await expect(applyJob(await source({ pages: 1 }), job)).rejects.toThrow(/nothing/);
  });
});

describe('n-up', () => {
  it('puts 2 pages side by side on a landscape sheet, in reading order', async () => {
    const job: StampJob = { kind: 'n-up', perSheet: 2, paper: 'a4', gap: true, border: true };
    const out = await applyJob(await source({ pages: 3 }), job);
    expect(out.pages).toBe(2);
    const shown = await look(out.bytes);
    expect(shown[0]!.width).toBeCloseTo(841.89, 2);
    const one = find(shown[0]!, 'Page 1')!;
    const two = find(shown[0]!, 'Page 2')!;
    expect(one.x).toBeLessThan(two.x);
    expect(find(shown[1]!, 'Page 3')).toBeDefined();
  });

  it('draws each rotated page the way a viewer showed it', async () => {
    const job: StampJob = { kind: 'n-up', perSheet: 4, paper: 'letter', gap: false, border: false };
    const bytes = await source({ pages: 4, rotations: [0, 90, 180, 270] });
    const before = await look(bytes);
    const shown = await look((await applyJob(bytes, job)).bytes);
    for (let i = 1; i <= 4; i++) {
      expect(find(shown[0]!, `Page ${i}`)!.angle, `page ${i}`).toBe(find(before[i - 1]!, `Page ${i}`)!.angle);
    }
  });

  it('can make one sheet alone, for the preview', async () => {
    const job: StampJob = { kind: 'n-up', perSheet: 2, paper: 'a4', gap: false, border: false };
    const out = await applyJob(await source({ pages: 3 }), job, 1);
    expect(out.pages).toBe(2);
    const shown = await look(out.bytes);
    expect(shown).toHaveLength(1);
    expect(find(shown[0]!, 'Page 3')).toBeDefined();
  });
});

describe('a page with nothing on it', () => {
  // A page with no content stream at all, as the blank page of the e2e
  // fixture has. pdf-lib refuses to embed such a page.
  async function withBlank() {
    const doc = await PDFDocument.load(await source({ pages: 2 }));
    doc.insertPage(1, A4);
    return doc.save();
  }

  it('comes through resize, n-up and booklet as a blank page', async () => {
    const resized = await look((await applyJob(await withBlank(), { kind: 'resize', paper: 'letter' })).bytes);
    expect(resized).toHaveLength(3);
    expect(resized[1]!.items).toEqual([]);
    const nup = await look((await applyJob(await withBlank(), { kind: 'n-up', perSheet: 4, paper: 'a4', gap: false, border: true })).bytes);
    expect(nup[0]!.items.map((i) => i.str).sort()).toEqual(['Page 1', 'Page 2']);
    const booklet = await look((await applyJob(await withBlank(), { kind: 'booklet', paper: 'a4' })).bytes);
    expect(booklet).toHaveLength(2);
  });

  it('can still be stamped', async () => {
    const shown = await look((await applyJob(await withBlank(), numbers)).bytes);
    expect(find(shown[1]!, 'Page 2 of 3')).toBeDefined();
  });
});

describe('booklet', () => {
  it('pairs the pages for folding: 4 then 1 on the front, 2 then 3 on the back', async () => {
    const out = await applyJob(await source({ pages: 4 }), { kind: 'booklet', paper: 'a4' });
    expect(out.pages).toBe(2);
    const [front, back] = await look(out.bytes);
    expect(front!.width).toBeCloseTo(841.89, 2);
    expect(find(front!, 'Page 4')!.x).toBeLessThan(find(front!, 'Page 1')!.x);
    expect(find(back!, 'Page 2')!.x).toBeLessThan(find(back!, 'Page 3')!.x);
  });

  it('leaves blank halves where the document is padded', async () => {
    const shown = await look((await applyJob(await source({ pages: 3 }), { kind: 'booklet', paper: 'letter' })).bytes);
    expect(shown[0]!.items.map((i) => i.str)).toEqual(['Page 1']);
  });
});

describe('handleStamp', () => {
  it('answers an inspect request with the document, or the reason it cannot be read', async () => {
    const ok = await handleStamp({ kind: 'inspect', bytes: await source({ pages: 2 }) });
    expect(ok).toMatchObject({ kind: 'info', info: { pageCount: 2 } });
    expect(await handleStamp({ kind: 'inspect', bytes: new Uint8Array([1, 2, 3]) })).toEqual({ kind: 'unreadable', reason: 'unreadable' });
  });

  it('answers an apply request with the new file', async () => {
    const out = await handleStamp({ kind: 'apply', bytes: await source({ pages: 2 }), job: numbers, only: 1 });
    expect(out).toMatchObject({ kind: 'result', result: { pages: 2 } });
  });
});
