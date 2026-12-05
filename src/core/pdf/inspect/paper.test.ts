import { describe, it, expect } from 'vitest';
import { paperName, toUnits, describePages, type PageBox } from './paper';

const A4: PageBox = { width: 595.28, height: 841.89, rotation: 0 };

describe('paperName', () => {
  it('names the common sizes either way up', () => {
    expect(paperName(595.28, 841.89)).toBe('A4');
    expect(paperName(841.89, 595.28)).toBe('A4');
    expect(paperName(612, 792)).toBe('Letter');
    expect(paperName(612, 1008)).toBe('Legal');
    expect(paperName(841.89, 1190.55)).toBe('A3');
  });

  it('allows the rounding that real files carry, and no more than 1 mm', () => {
    expect(paperName(595, 842)).toBe('A4');
    expect(paperName(595.28 + 2.8, 841.89)).toBe('A4');
    expect(paperName(595.28 + 3, 841.89)).toBeNull();
    expect(paperName(500, 500)).toBeNull();
  });
});

describe('toUnits', () => {
  it('converts points to millimetres and inches', () => {
    expect(toUnits(612)).toEqual({ pt: 612, mm: 215.9, in: 8.5 });
    expect(toUnits(595.28).mm).toBe(210);
  });
});

describe('describePages', () => {
  it('reads a uniform document as one size with nothing odd', () => {
    const d = describePages([A4, A4, A4, A4]);
    expect(d.usual).toMatchObject({ paper: 'A4', orientation: 'portrait', width: 595.28, height: 841.89 });
    expect(d.pages.map((p) => p.differs)).toEqual([false, false, false, false]);
    expect(d.mixed).toBe(false);
  });

  it('turns a page by its rotation before calling it landscape', () => {
    const d = describePages([A4, { ...A4, rotation: 90 }, A4]);
    expect(d.pages[1]).toMatchObject({ orientation: 'landscape', shownWidth: 841.89, shownHeight: 595.28, differs: true });
    expect(d.mixed).toBe(true);
  });

  it('flags the pages that are not the most common size', () => {
    const letter: PageBox = { width: 612, height: 792, rotation: 0 };
    const d = describePages([A4, letter, A4]);
    expect(d.pages.filter((p) => p.differs).map((p) => p.number)).toEqual([2]);
    expect(d.pages[1]!.paper).toBe('Letter');
  });

  it('normalises odd rotation values the way viewers do', () => {
    const d = describePages([{ ...A4, rotation: -90 }, { ...A4, rotation: 450 }]);
    expect(d.pages.map((p) => p.rotation)).toEqual([270, 90]);
  });

  it('calls a square page square', () => {
    expect(describePages([{ width: 500, height: 500, rotation: 0 }]).pages[0]!.orientation).toBe('square');
  });
});
