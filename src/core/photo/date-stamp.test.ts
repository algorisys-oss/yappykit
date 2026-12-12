import { describe, expect, it } from 'vitest';
import { stampText, segmentsFor, stampLayout, STAMP_FORMATS } from './date-stamp';

const d = new Date(2026, 11, 3, 9, 5);

describe('stampText', () => {
  it('writes the film-camera styles with a two-digit year after an apostrophe', () => {
    expect(stampText(d, 'ymd', false)).toBe("'26 12 3");
    expect(stampText(d, 'mdy', false)).toBe("12 3 '26");
    expect(stampText(d, 'dmy', false)).toBe("3 12 '26");
    expect(stampText(d, 'ymd', true)).toBe("'26 12 3  9:05");
  });

  it('offers three orders', () => {
    expect(STAMP_FORMATS.map((f) => f.value)).toEqual(['ymd', 'mdy', 'dmy']);
  });
});

describe('segmentsFor', () => {
  it('lights seven segments for 8, two for 1 and six for 0', () => {
    expect(segmentsFor('8')).toHaveLength(7);
    expect(segmentsFor('1')).toHaveLength(2);
    expect(segmentsFor('0')).toHaveLength(6);
  });

  it('draws an apostrophe and a colon, and nothing for a space', () => {
    expect(segmentsFor("'").length).toBeGreaterThan(0);
    expect(segmentsFor(':')).toHaveLength(2);
    expect(segmentsFor(' ')).toHaveLength(0);
  });
});

describe('stampLayout', () => {
  it('sizes the digits from the photo, and puts the stamp inside the chosen corner', () => {
    const l = stampLayout(4000, 3000, "'26 12 3", { corner: 'bottom-right', size: 4 });
    expect(l.digitHeight).toBeCloseTo(120, 0);
    expect(l.x + l.width).toBeLessThanOrEqual(4000);
    expect(l.x).toBeGreaterThan(2000);
    expect(l.y + l.digitHeight).toBeLessThanOrEqual(3000);
    expect(l.y).toBeGreaterThan(2000);
  });
});
