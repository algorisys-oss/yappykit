import { describe, it, expect } from 'vitest';
import { scanContent } from './content';

const scan = (s: string) => scanContent(new TextEncoder().encode(s));

describe('scanContent', () => {
  it('reads the fonts a page selects', () => {
    const r = scan('BT /F1 12 Tf (Hi) Tj ET BT /F2 9 Tf (Lo) Tj ET');
    expect([...r.fonts]).toEqual(['F1', 'F2']);
  });

  it('reads the device colours set straight from the page', () => {
    const r = scan('0 0 0 rg 1 0 0 RG 0 0 0 1 k 0.5 g');
    expect([...r.device].sort()).toEqual(['DeviceCMYK', 'DeviceGray', 'DeviceRGB']);
  });

  it('reads named colour spaces, drawn objects and shadings', () => {
    const r = scan('/CS0 cs 1 scn /CS1 CS /Im1 Do /Sh0 sh');
    expect([...r.colourSpaces]).toEqual(['CS0', 'CS1']);
    expect([...r.xobjects]).toEqual(['Im1']);
    expect([...r.shadings]).toEqual(['Sh0']);
  });

  it('is not fooled by operator names inside strings or comments', () => {
    const r = scan('BT /F1 1 Tf (0 0 0 1 k /F9 2 Tf \\) rg) Tj <2f4639> Tj ET % 1 0 0 rg\n');
    expect([...r.fonts]).toEqual(['F1']);
    expect(r.device.size).toBe(0);
  });

  it('handles nested parentheses in a string', () => {
    const r = scan('(a (b) c) Tj 1 g');
    expect([...r.device]).toEqual(['DeviceGray']);
  });

  it('counts inline images and their colour space, and skips their binary data', () => {
    const r = scan('BI /W 2 /H 1 /CS /RGB /BPC 8 ID \x00\x01k\x02rg\x03\xff EI 0 0 0 1 k');
    expect(r.inlineImages).toBe(1);
    expect([...r.inlineSpaces]).toEqual(['DeviceRGB']);
    expect([...r.device]).toEqual(['DeviceCMYK']);
  });

  it('reads dictionaries passed to marked content without tripping', () => {
    const r = scan('/Span << /ActualText (x) /MCID 3 >> BDC /F1 10 Tf EMC');
    expect([...r.fonts]).toEqual(['F1']);
  });
});
