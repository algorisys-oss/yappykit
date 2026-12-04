import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { buildDocPdf } from './pdf';
import type { BusinessDoc } from './model';

const doc: BusinessDoc = {
  title: 'Invoice',
  number: { label: 'Invoice number', value: 'INV-001' },
  fields: [{ label: 'Issued', value: '5 Dec 2026' }],
  seller: { label: 'From', name: 'Ana Studio', details: 'London' },
  buyer: { label: 'Bill to', name: 'Bo Ltd', details: '' },
  currency: 'GBP',
  items: [{ description: 'Design work', quantity: 3000, unitPrice: 12000, discount: 0, taxRate: 20000 }],
  taxRounding: 'document',
  taxLabel: 'VAT',
  totalLabel: 'Amount due',
  sections: [],
  paper: 'a4',
};

describe('buildDocPdf', () => {
  it('writes a PDF that pdf-lib can open again, on the paper asked for', async () => {
    const out = await buildDocPdf(doc);
    expect(new TextDecoder().decode(out.bytes.slice(0, 5))).toBe('%PDF-');
    const back = await PDFDocument.load(out.bytes);
    expect(back.getPageCount()).toBe(1);
    expect(back.getPage(0).getSize().width).toBeCloseTo(595.28, 1);
    expect(back.getTitle()).toBe('Invoice INV-001');
    expect(out).toMatchObject({ pages: 1, missing: [], currencyAsCode: false });

    const letter = await PDFDocument.load((await buildDocPdf({ ...doc, paper: 'letter' })).bytes);
    expect(letter.getPage(0).getSize()).toEqual({ width: 612, height: 792 });
  });

  it('does not throw on characters the fonts lack, and reports them', async () => {
    const out = await buildDocPdf({ ...doc, currency: 'INR', buyer: { ...doc.buyer, name: '李雷' } });
    expect(out.missing).toEqual(['李', '雷']);
    expect(out.currencyAsCode).toBe(true);
    expect((await PDFDocument.load(out.bytes)).getPageCount()).toBe(1);
  });

  it('makes as many pages as the layout needs', async () => {
    const items = Array.from({ length: 150 }, (_, i) => ({ ...doc.items[0]!, description: `Line ${i}` }));
    const out = await buildDocPdf({ ...doc, items });
    expect(out.pages).toBeGreaterThan(2);
    expect((await PDFDocument.load(out.bytes)).getPageCount()).toBe(out.pages);
  });
});
