import { describe, it, expect } from 'vitest';
import { docFileName, docTexts, printDate, readLines, type BusinessDoc } from './model';

describe('printDate', () => {
  it('writes a date the same way for US and UK readers', () => {
    expect(printDate('2026-12-05')).toBe('5 Dec 2026');
    expect(printDate('2027-01-31')).toBe('31 Jan 2027');
  });

  it('gives back an empty string for an empty field and throws for a bad one', () => {
    expect(printDate('')).toBe('');
    expect(() => printDate('2026-02-30')).toThrow(/28 days/);
  });
});

describe('readLines', () => {
  it('reads the typed rows into exact integers', () => {
    const items = readLines(
      [{ description: 'Design', quantity: '1.5', unitPrice: '80', discount: '', taxRate: '20' }],
      'GBP',
    );
    expect(items).toEqual([{ description: 'Design', quantity: 1500, unitPrice: 8000, discount: 0, taxRate: 20000 }]);
  });

  it('skips rows left completely empty', () => {
    const items = readLines(
      [
        { description: '', quantity: '', unitPrice: '', discount: '', taxRate: '' },
        { description: 'Hosting', quantity: '1', unitPrice: '10', discount: '', taxRate: '' },
      ],
      'USD',
    );
    expect(items).toHaveLength(1);
  });

  it('a row with only a description defaults to one at zero', () => {
    expect(readLines([{ description: 'Free setup', quantity: '', unitPrice: '', discount: '', taxRate: '' }], 'USD')).toEqual([
      { description: 'Free setup', quantity: 1000, unitPrice: 0, discount: 0, taxRate: 0 },
    ]);
  });

  it('names the row in its error', () => {
    expect(() =>
      readLines(
        [
          { description: 'A', quantity: '1', unitPrice: '1', discount: '', taxRate: '' },
          { description: 'B', quantity: 'two', unitPrice: '1', discount: '', taxRate: '' },
        ],
        'USD',
      ),
    ).toThrow(/Item 2 quantity/);
  });

  it('wants a description when a row has an amount', () => {
    expect(() => readLines([{ description: ' ', quantity: '1', unitPrice: '5', discount: '', taxRate: '' }], 'USD')).toThrow(
      /Item 1 needs a description/,
    );
  });
});

describe('readLines with configured columns', () => {
  const row = { description: 'Taxi to client', quantity: '1', unitPrice: '24.50', discount: '', taxRate: '' };

  it('prints a line date and keeps a category', () => {
    expect(readLines([{ ...row, date: '2026-11-03', category: 'Travel' }], 'USD')).toEqual([
      { description: 'Taxi to client', quantity: 1000, unitPrice: 2450, discount: 0, taxRate: 0, date: '3 Nov 2026', category: 'Travel' },
    ]);
  });

  it('names a bad line date by its row', () => {
    expect(() => readLines([{ ...row, date: '2026-02-30' }], 'USD')).toThrow(/Item 1 date: February 2026 has 28 days/);
  });

  it('uses the kind\'s own column names in errors', () => {
    expect(() => readLines([{ ...row, quantity: 'two' }], 'USD', { quantity: 'Hours' })).toThrow(/Item 1 hours/);
    expect(() => readLines([{ ...row, unitPrice: 'ten' }], 'USD', { unitPrice: 'Hourly rate' })).toThrow(/Item 1 hourly rate/);
  });

  it('a chosen category alone does not make a row, but a date does', () => {
    const empty = { description: '', quantity: '', unitPrice: '', discount: '', taxRate: '' };
    expect(readLines([{ ...empty, category: 'Travel' }], 'USD')).toEqual([]);
    expect(() => readLines([{ ...empty, date: '2026-11-03' }], 'USD')).toThrow(/Item 1 needs a description/);
  });
});

const doc: BusinessDoc = {
  title: 'Invoice',
  number: { label: 'Invoice number', value: 'INV/2026:07' },
  fields: [{ label: 'Issued', value: '5 Dec 2026' }],
  seller: { label: 'From', name: 'Ana Studio', details: 'Lisbon' },
  buyer: { label: 'Bill to', name: 'Пётр', details: '' },
  currency: 'EUR',
  items: [{ description: 'Logo', quantity: 1000, unitPrice: 1000, discount: 0, taxRate: 0 }],
  taxRounding: 'document',
  taxLabel: 'VAT',
  totalLabel: 'Amount due',
  sections: [{ label: 'Notes', value: 'Thanks' }],
  paper: 'a4',
};

describe('docTexts', () => {
  it('lists every string the PDF will draw, so the page can warn before download', () => {
    const texts = docTexts(doc);
    expect(texts).toContain('Пётр');
    expect(texts).toContain('Logo');
    expect(texts).toContain('Thanks');
    expect(texts).toContain('INV/2026:07');
  });

  it('includes line dates, categories and column names', () => {
    const texts = docTexts({
      ...doc,
      columns: { quantity: 'Hours', unitPrice: 'Hourly rate', date: 'Date', category: 'Category' },
      items: [{ ...doc.items[0]!, date: '3 Nov 2026', category: 'Repas' }],
    });
    for (const s of ['Hours', 'Hourly rate', 'Date', 'Category', '3 Nov 2026', 'Repas']) expect(texts).toContain(s);
  });

  it('skips column names a kind leaves unset', () => {
    expect(docTexts({ ...doc, columns: { quantity: 'Hours', date: undefined } })).not.toContain(undefined);
  });
});

describe('docFileName', () => {
  it('makes a safe file name from the title and number', () => {
    expect(docFileName(doc)).toBe('Invoice INV-2026-07.pdf');
    expect(docFileName({ ...doc, number: { label: 'No.', value: '' } })).toBe('Invoice.pdf');
  });
});
