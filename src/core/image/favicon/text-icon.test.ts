import { describe, it, expect } from 'vitest';
import { iconText, textIconSvg, TEXT_ICON_FONTS, type TextIconSpec } from './text-icon';

const spec: TextIconSpec = { text: 'Y', shape: 'rounded', background: '#1b1f3b', color: '#ffffff', font: 'sans', bold: true };

describe('iconText', () => {
  it('keeps up to three characters, trimmed', () => {
    expect(iconText('  ab ')).toBe('ab');
    expect(iconText('Yappy')).toBe('Yap');
    expect(iconText('')).toBe('');
  });

  it('counts an emoji as one character, even one built from several code points', () => {
    expect(iconText('👍🏽x')).toBe('👍🏽x');
    expect(iconText('👨‍👩‍👧')).toBe('👨‍👩‍👧');
  });
});

describe('textIconSvg', () => {
  it('draws a square, a rounded square or a circle behind the text', () => {
    expect(textIconSvg({ ...spec, shape: 'square' })).toContain('<rect width="100" height="100" fill="#1b1f3b"/>');
    expect(textIconSvg(spec)).toContain('<rect width="100" height="100" rx="22" fill="#1b1f3b"/>');
    expect(textIconSvg({ ...spec, shape: 'circle' })).toContain('<circle cx="50" cy="50" r="50" fill="#1b1f3b"/>');
  });

  it('centres the text in the chosen font and weight', () => {
    const svg = textIconSvg(spec);
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">')).toBe(true);
    expect(svg).toContain('text-anchor="middle"');
    expect(svg).toContain('dominant-baseline="central"');
    expect(svg).toContain(`font-family="${TEXT_ICON_FONTS.find((f) => f.value === 'sans')!.stack.replace(/"/g, '&quot;')}"`);
    expect(svg).toContain('font-weight="700"');
    expect(svg).toContain('fill="#ffffff">Y</text>');
    expect(textIconSvg({ ...spec, bold: false })).toContain('font-weight="400"');
  });

  it('makes the text smaller as it gets longer', () => {
    const size = (t: string) => Number(/font-size="([\d.]+)"/.exec(textIconSvg({ ...spec, text: t }))![1]);
    expect(size('A')).toBeGreaterThan(size('AB'));
    expect(size('AB')).toBeGreaterThan(size('ABC'));
  });

  it('escapes what a person typed', () => {
    const svg = textIconSvg({ ...spec, text: '<&>', background: '"/><x' });
    expect(svg).toContain('&lt;&amp;&gt;');
    expect(svg).not.toContain('"/><x');
  });

  it('draws no shape for a transparent background', () => {
    const svg = textIconSvg({ ...spec, background: 'transparent' });
    expect(svg).not.toContain('<rect');
    expect(svg).not.toContain('<circle');
  });
});
