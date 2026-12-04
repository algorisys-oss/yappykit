import { describe, it, expect } from 'vitest';
import { layoutDoc, wrapText, type Measure, type TextOp } from './layout';
import type { BusinessDoc } from './model';
import type { LineItem } from './totals';

/** Every character half the font size wide: crude, but predictable for tests. */
const measure: Measure = (text, size) => text.length * size * 0.5;

const item = (description: string, quantity: number, unitPrice: number, taxRate = 0, discount = 0): LineItem => ({
  description,
  quantity,
  unitPrice,
  taxRate,
  discount,
});

const base: BusinessDoc = {
  title: 'Invoice',
  number: { label: 'Invoice number', value: 'INV-001' },
  fields: [
    { label: 'Issued', value: '5 Dec 2026' },
    { label: 'Due', value: '' },
  ],
  seller: { label: 'From', name: 'Ana Studio', details: '1 High St\nLondon' },
  buyer: { label: 'Bill to', name: 'Bo Ltd', details: '' },
  currency: 'GBP',
  items: [item('Design work', 3000, 12000, 20000)],
  taxRounding: 'document',
  taxLabel: 'VAT',
  totalLabel: 'Amount due',
  sections: [
    { label: 'Notes', value: 'Thank you.' },
    { label: 'Terms', value: '' },
  ],
  paper: 'a4',
};

const texts = (ops: { t: string }[]) => (ops.filter((o) => o.t === 'text') as TextOp[]).map((o) => o.text);
const all = (doc: BusinessDoc) => layoutDoc(doc, measure).pages.flatMap((p) => texts(p));

describe('wrapText', () => {
  it('breaks at spaces to fit the width and keeps line breaks', () => {
    // 5pt per character at size 10: 30pt fits 6 characters.
    expect(wrapText('aaa bbb ccc\nd', 30, 10, false, measure)).toEqual(['aaa', 'bbb', 'ccc', 'd']);
    expect(wrapText('aa bb', 30, 10, false, measure)).toEqual(['aa bb']);
  });

  it('splits a word longer than the width', () => {
    expect(wrapText('abcdefghij', 30, 10, false, measure)).toEqual(['abcdef', 'ghij']);
  });

  it('gives one empty line for empty text', () => {
    expect(wrapText('', 30, 10, false, measure)).toEqual(['']);
  });
});

describe('layoutDoc', () => {
  it('draws the title, number, filled fields, parties, the line and the totals', () => {
    const t = all(base);
    for (const s of ['Invoice', 'INV-001', 'Issued', '5 Dec 2026', 'From', 'Ana Studio', 'London', 'Bill to', 'Bo Ltd', 'Design work'])
      expect(t).toContain(s);
    // 3 x 120.00 = 360.00, VAT 20% = 72.00, total 432.00
    expect(t).toContain('£360.00');
    expect(t).toContain('VAT 20% on £360.00');
    expect(t).toContain('£72.00');
    expect(t).toContain('Amount due');
    expect(t).toContain('£432.00');
    expect(t).toContain('Notes');
    expect(t).toContain('Thank you.');
  });

  it('skips empty fields and sections', () => {
    const t = all(base);
    expect(t).not.toContain('Due');
    expect(t).not.toContain('Terms');
  });

  it('shows a discount column and discount rows only when a line has a discount', () => {
    expect(all(base)).not.toContain('Disc.');
    const t = all({ ...base, items: [item('Work', 2000, 10000, 10000, 12500)] });
    expect(t).toContain('Disc.');
    expect(t).toContain('12.5%');
    expect(t).toContain('Before discounts');
    expect(t).toContain('-£25.00');
  });

  it('leaves out the tax column and tax rows when nothing is taxed', () => {
    const t = all({ ...base, items: [item('Work', 1000, 5000)] });
    expect(t).not.toContain('VAT');
    expect(t).toContain('£50.00');
  });

  it('shows one tax row per rate', () => {
    const t = all({ ...base, items: [item('A', 1000, 10000, 20000), item('B', 1000, 1000, 5000)] });
    expect(t).toContain('VAT 20% on £100.00');
    expect(t).toContain('VAT 5% on £10.00');
  });

  it('prints the ISO code for a symbol the fonts lack, and says so', () => {
    const out = layoutDoc({ ...base, currency: 'INR', items: [item('Work', 1000, 123456)] }, measure);
    expect(out.currencyAsCode).toBe(true);
    expect(out.pages.flatMap(texts)).toContain('INR 1,234.56');
    expect(layoutDoc(base, measure).currencyAsCode).toBe(false);
  });

  it('reports characters it had to replace', () => {
    const out = layoutDoc({ ...base, buyer: { ...base.buyer, name: 'Пётр' } }, measure);
    expect(out.missing).toEqual(['П', 'ё', 'т', 'р']);
    expect(out.pages.flatMap(texts)).toContain('????');
  });

  it('runs a long table onto more pages, repeating the header and numbering the pages', () => {
    const items = Array.from({ length: 120 }, (_, i) => item(`Line ${i + 1}`, 1000, 100));
    const out = layoutDoc({ ...base, items }, measure);
    expect(out.pages.length).toBeGreaterThan(2);
    for (const page of out.pages) expect(texts(page)).toContain('Description');
    expect(texts(out.pages[1]!)).toContain(`Invoice INV-001, page 2 of ${out.pages.length}`);
    expect(out.pages.flatMap(texts)).toContain('Line 120');
  });

  it('keeps every text inside the margins and above the bottom margin', () => {
    const items = Array.from({ length: 60 }, (_, i) => item(`A long description for line ${i + 1} that has to wrap onto a second line at least`, 1500, 99999, 20000, 5000));
    const out = layoutDoc({ ...base, items }, measure);
    for (const page of out.pages)
      for (const op of page) {
        if (op.t !== 'text') continue;
        expect(op.x).toBeGreaterThanOrEqual(out.margin - 0.01);
        expect(op.x + measure(op.text, op.size, !!op.bold)).toBeLessThanOrEqual(out.width - out.margin + 0.01);
        expect(op.y).toBeGreaterThanOrEqual(out.margin / 2 - 0.01);
      }
  });

  it('uses the paper size asked for', () => {
    expect(layoutDoc(base, measure)).toMatchObject({ width: 595.28, height: 841.89 });
    expect(layoutDoc({ ...base, paper: 'letter' }, measure)).toMatchObject({ width: 612, height: 792 });
  });

  it('draws no money at all when prices are off', () => {
    const t = all({ ...base, showPrices: false });
    expect(t).toContain('Design work');
    expect(t).toContain('3');
    expect(t.some((s) => s.includes('£'))).toBe(false);
    expect(t).not.toContain('Amount due');
  });

  it('heads the number columns Qty and Unit price unless the kind names them', () => {
    expect(all(base)).toEqual(expect.arrayContaining(['Qty', 'Unit price']));
    const t = all({ ...base, columns: { quantity: 'Hours', unitPrice: 'Hourly rate' } });
    expect(t).toEqual(expect.arrayContaining(['Hours', 'Hourly rate']));
    expect(t).not.toContain('Qty');
    expect(t).not.toContain('Unit price');
  });

  it('heads the quantity column with the kind\'s name when prices are off', () => {
    const t = all({ ...base, showPrices: false, columns: { quantity: 'Quantity' } });
    expect(t).toContain('Quantity');
    expect(t).not.toContain('Qty');
  });

  it('draws a date and a category column left of the description, only when asked', () => {
    const dated = { ...base, columns: { date: 'Date', category: 'Category' }, items: [{ ...item('Taxi', 1000, 2450), date: '3 Nov 2026', category: 'Travel' }] };
    const page = layoutDoc(dated, measure).pages[0]!.filter((o): o is TextOp => o.t === 'text');
    const at = (s: string) => page.find((o) => o.text === s)!;
    for (const s of ['Date', 'Category', '3 Nov 2026', 'Travel', 'Taxi']) expect(at(s)).toBeDefined();
    expect(at('Date').x).toBe(48);
    expect(at('3 Nov 2026').x).toBe(48);
    expect(at('Category').x).toBeGreaterThan(at('3 Nov 2026').x + measure('3 Nov 2026', 9.5, false));
    expect(at('Travel').x).toBe(at('Category').x);
    expect(at('Description').x).toBeGreaterThan(at('Travel').x + measure('Travel', 9.5, false));
    expect(at('Taxi').x).toBe(at('Description').x);
    expect(all(base)).not.toContain('Date');
  });

  it('keeps dated, categorised rows inside the margins', () => {
    const items = Array.from({ length: 40 }, (_, i) => ({
      ...item(`A long description for line ${i + 1} that has to wrap onto a second line at least`, 1000, 99999),
      date: '30 Nov 2026',
      category: 'Accommodation',
    }));
    const out = layoutDoc({ ...base, items, columns: { date: 'Date', category: 'Category' } }, measure);
    for (const page of out.pages)
      for (const op of page) {
        if (op.t !== 'text') continue;
        expect(op.x).toBeGreaterThanOrEqual(out.margin - 0.01);
        expect(op.x + measure(op.text, op.size, !!op.bold)).toBeLessThanOrEqual(out.width - out.margin + 0.01);
      }
  });

  it('prints a fractional quantity as typed', () => {
    expect(all({ ...base, items: [item('Hours', 1500, 8000)] })).toContain('1.5');
  });
});
