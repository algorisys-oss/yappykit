import { describe, it, expect } from 'vitest';
import { barRuns, linearSvg, retailSvg } from './svg';

describe('barRuns', () => {
  it('merges neighbouring dark modules into one bar', () => {
    expect(barRuns('1101000111')).toEqual([
      { x: 0, w: 2 },
      { x: 3, w: 1 },
      { x: 7, w: 3 },
    ]);
  });
});

describe('linearSvg', () => {
  it('draws bars one unit per module inside a ten-module quiet zone, with the text below', () => {
    const svg = linearSvg('101', 'A<&');
    expect(svg).toContain('viewBox="0 0 23 ');
    expect(svg).toContain('<rect x="10" y="0" width="1"');
    expect(svg).toContain('<rect x="12" y="0" width="1"');
    expect(svg).toContain('A&lt;&amp;');
    expect(svg).toContain('fill="#ffffff"');
  });
});

describe('retailSvg', () => {
  it('draws long guard bars and the digits in their groups', () => {
    const svg = retailSvg('4006381333931', 'ean13');
    // 11 modules of quiet zone on the left, 7 on the right, as GS1 asks for EAN-13.
    expect(svg).toContain('viewBox="0 0 113 ');
    expect(svg).toContain('>4<');
    expect(svg).toContain('>006381<');
    expect(svg).toContain('>333931<');
  });

  it('prints UPC-A with its first and last digits outside the bars', () => {
    const svg = retailSvg('036000291452', 'upca');
    expect(svg).toContain('>0<');
    expect(svg).toContain('>36000<');
    expect(svg).toContain('>29145<');
    expect(svg).toContain('>2<');
  });
});
