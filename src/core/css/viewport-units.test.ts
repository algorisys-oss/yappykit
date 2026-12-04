import { describe, it, expect } from 'vitest';
import { viewportConvert } from './viewport-units';

const phone = { width: 390, height: 844, bars: 0 };

describe('viewportConvert', () => {
  it('turns a viewport unit into pixels', () => {
    expect(viewportConvert({ value: 50, unit: 'vw' }, phone).px).toBe(195);
    expect(viewportConvert({ value: 100, unit: 'vh' }, phone).px).toBe(844);
    expect(viewportConvert({ value: 10, unit: 'vmin' }, phone).px).toBe(39);
    expect(viewportConvert({ value: 10, unit: 'vmax' }, phone).px).toBe(84.4);
  });

  it('turns pixels into every viewport unit', () => {
    const r = viewportConvert({ value: 300, unit: 'px' }, phone);
    expect(r.vw).toBeCloseTo(76.923, 3);
    expect(r.vh).toBeCloseTo(35.545, 3);
    expect(r.vmin).toBeCloseTo(76.923, 3);
    expect(r.vmax).toBeCloseTo(35.545, 3);
  });

  it('separates small, large and dynamic heights when the browser bars come and go', () => {
    const withBars = { ...phone, bars: 100 };
    const r = viewportConvert({ value: 100, unit: 'dvh' }, withBars);
    expect(r.px).toBe(744);
    expect(r.pxHidden).toBe(844);
    expect(viewportConvert({ value: 100, unit: 'svh' }, withBars).px).toBe(744);
    expect(viewportConvert({ value: 100, unit: 'lvh' }, withBars).px).toBe(844);
    const back = viewportConvert({ value: 372, unit: 'px' }, withBars);
    expect(back.svh).toBe(50);
    expect(back.dvh).toEqual({ shown: 50, hidden: (372 / 844) * 100 });
  });

  it('keeps one answer for dvh when nothing comes and goes', () => {
    const r = viewportConvert({ value: 50, unit: 'dvh' }, phone);
    expect(r.px).toBe(422);
    expect(r.pxHidden).toBe(422);
  });

  it('refuses toolbars taller than the screen', () => {
    expect(() => viewportConvert({ value: 1, unit: 'px' }, { width: 390, height: 844, bars: 844 })).toThrow('shorter');
    expect(() => viewportConvert({ value: 1, unit: 'px' }, { width: 0, height: 844, bars: 0 })).toThrow('more than zero');
  });
});
