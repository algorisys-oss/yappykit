import { describe, it, expect } from 'vitest';
import { quoteFamily, fontStack, pairCss, guessGeneric, CLASSIC_PAIRS, GENERIC_FAMILIES, cleanFamilyName } from './pairing';

describe('quoteFamily', () => {
  it('leaves generic keywords bare and quotes real names', () => {
    expect(quoteFamily('serif')).toBe('serif');
    expect(quoteFamily('ui-rounded')).toBe('ui-rounded');
    expect(quoteFamily('Georgia')).toBe('"Georgia"');
    expect(quoteFamily('Times New Roman')).toBe('"Times New Roman"');
  });

  it('escapes quotes and backslashes, and drops control characters', () => {
    expect(quoteFamily('A"B\\C\n')).toBe('"A\\"B\\\\C"');
  });
});

describe('fontStack', () => {
  it('ends a named font with its generic fallback, once', () => {
    expect(fontStack({ family: 'Georgia', generic: 'serif' })).toBe('"Georgia", serif');
    expect(fontStack({ family: 'serif', generic: 'serif' })).toBe('serif');
  });
});

describe('guessGeneric', () => {
  it('reads the usual words in a family name', () => {
    expect(guessGeneric('Courier New')).toBe('monospace');
    expect(guessGeneric('Fira Code')).toBe('monospace');
    expect(guessGeneric('Noto Sans')).toBe('sans-serif');
    expect(guessGeneric('PT Serif')).toBe('serif');
    expect(guessGeneric('Georgia')).toBe('serif');
    expect(guessGeneric('Brush Script MT')).toBe('cursive');
    expect(guessGeneric('Mystery')).toBe('sans-serif');
  });
});

describe('pairCss', () => {
  it('writes rules for headings and body text', () => {
    const css = pairCss(
      { family: 'Georgia', generic: 'serif', weight: 700 },
      { family: 'Verdana', generic: 'sans-serif', weight: 400 },
      [],
    );
    expect(css).toBe(
      'h1, h2, h3, h4, h5, h6 {\n  font-family: "Georgia", serif;\n  font-weight: 700;\n}\n\nbody {\n  font-family: "Verdana", sans-serif;\n  font-weight: 400;\n}\n',
    );
  });

  it('adds an @font-face rule for each font that came from a file', () => {
    const css = pairCss({ family: 'My Font', generic: 'serif', weight: 700 }, { family: 'serif', generic: 'serif', weight: 400 }, [
      { family: 'My Font', fileName: 'my-font.woff2' },
    ]);
    expect(css.startsWith('@font-face {\n  font-family: "My Font";\n  src: url("my-font.woff2") format("woff2");\n  font-display: swap;\n}\n\n')).toBe(true);
  });
});

describe('data', () => {
  it('lists classic pairs of different fonts, each with a generic fallback', () => {
    expect(CLASSIC_PAIRS.length).toBeGreaterThanOrEqual(8);
    for (const p of CLASSIC_PAIRS) {
      expect(p.heading.family).not.toBe(p.body.family);
      expect(GENERIC_FAMILIES.map((g) => g.family)).toContain(p.heading.generic);
      expect(GENERIC_FAMILIES.map((g) => g.family)).toContain(p.body.generic);
    }
  });

  it('cleans a family name from a file into something safe to show and use', () => {
    expect(cleanFamilyName('  My\u0000 Font  ')).toBe('My Font');
    expect(cleanFamilyName('')).toBe('');
  });
});
