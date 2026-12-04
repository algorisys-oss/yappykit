import { describe, it, expect } from 'vitest';
import { visualize, summarize, cleanWhitespace } from './whitespace';

describe('visualize', () => {
  it('splits text into visible runs and named whitespace', () => {
    expect(visualize('a b\tc\r\nd')).toEqual([
      { kind: 'text', text: 'a' },
      { kind: 'space', text: ' ' },
      { kind: 'text', text: 'b' },
      { kind: 'tab', text: '\t' },
      { kind: 'text', text: 'c' },
      { kind: 'crlf', text: '\r\n' },
      { kind: 'text', text: 'd' },
    ]);
  });

  it('names the characters you cannot see', () => {
    const g = visualize('x\u00a0y\u200bz\ufeff\u2003');
    expect(g.map((x) => x.kind)).toEqual(['text', 'nbsp', 'text', 'invisible', 'text', 'invisible', 'other-space']);
    expect(g[1]!.name).toBe('No-break space (U+00A0)');
    expect(g[3]!.name).toBe('Zero-width space (U+200B)');
    expect(g[5]!.name).toBe('Byte order mark (U+FEFF)');
    expect(g[6]!.name).toBe('Em space (U+2003)');
  });

  it('flags bidi controls, which can make code read differently from how it runs', () => {
    expect(visualize('a\u202eb')[1]).toEqual({ kind: 'invisible', text: '\u202e', name: 'Right-to-left override (U+202E)' });
  });
});

describe('summarize', () => {
  it('counts each kind and finds trailing spaces and mixed indentation by line', () => {
    const s = summarize('ok  \n\t  mixed\r\nfine\u00a0\u200b\n  \tagain\t');
    expect(s.spaces).toBe(6);
    expect(s.tabs).toBe(3);
    expect(s.lineBreaks).toEqual({ lf: 2, crlf: 1, cr: 0 });
    expect(s.nbsp).toBe(1);
    expect(s.invisible).toBe(1);
    expect(s.trailingLines).toEqual([1, 4]);
    expect(s.mixedIndentLines).toEqual([2, 4]);
  });
});

describe('cleanWhitespace', () => {
  const messy = 'a\u00a0b\u200b  \r\nc\t\r\n';
  it('applies only the fixes asked for', () => {
    expect(cleanWhitespace(messy, { nbsp: true })).toBe('a b\u200b  \r\nc\t\r\n');
    expect(cleanWhitespace(messy, { invisible: true })).toBe('a\u00a0b  \r\nc\t\r\n');
    expect(cleanWhitespace(messy, { trailing: true })).toBe('a\u00a0b\u200b\r\nc\r\n');
    expect(cleanWhitespace(messy, { lineEndings: 'lf' })).toBe('a\u00a0b\u200b  \nc\t\n');
    expect(cleanWhitespace('a\nb', { lineEndings: 'crlf' })).toBe('a\r\nb');
  });

  it('keeps the joiner inside an emoji sequence, which would otherwise fall apart', () => {
    const family = '👨\u200d👩\u200d👧';
    expect(cleanWhitespace(`${family} a\u200db`, { invisible: true })).toBe(`${family} ab`);
  });
});
