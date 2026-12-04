import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { canPrint, printable, unprintable } from './encode';

describe('canPrint', () => {
  it('agrees with what pdf-lib Helvetica can encode, for every BMP character up to U+2FFF', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const set = new Set(font.getCharacterSet());
    const wrong: string[] = [];
    for (let cp = 0x20; cp <= 0x2fff; cp++) {
      const ch = String.fromCodePoint(cp);
      if (canPrint(ch) !== set.has(cp)) wrong.push(cp.toString(16));
    }
    expect(wrong).toEqual([]);
  });
});

describe('printable', () => {
  it('keeps Latin-1 and WinAnsi punctuation', () => {
    expect(printable('Café Müller, “quoted” – €5')).toEqual({ text: 'Café Müller, “quoted” – €5', missing: [] });
  });

  it('folds narrow and thin spaces and the minus sign', () => {
    expect(printable('1\u202F234 \u2212 5').text).toBe('1 234 - 5');
  });

  it('replaces what it cannot draw with ? and lists each character once', () => {
    expect(printable('₹ 500 for 李 and 李')).toEqual({ text: '? 500 for ? and ?', missing: ['₹', '李'] });
  });

  it('keeps line breaks and turns tabs into spaces', () => {
    expect(printable('a\tb\nc')).toEqual({ text: 'a b\nc', missing: [] });
  });

  it('treats an emoji as one character', () => {
    expect(printable('Hi 👋').missing).toEqual(['👋']);
  });
});

describe('unprintable', () => {
  it('collects missing characters across many strings in first-seen order', () => {
    expect(unprintable(['Ivan Петров', 'ok', 'Пётр ₹'])).toEqual(['П', 'е', 'т', 'р', 'о', 'в', 'ё', '₹']);
  });
});
