import { describe, it, expect } from 'vitest';
import { roi } from './roi';

describe('return on investment', () => {
  it('gives the gain and the ROI', () => {
    const r = roi({ invested: 10_000, returned: 15_000 });
    expect(r.gain).toBe(5_000);
    expect(r.roiPct).toBeCloseTo(50, 9);
    expect(r.annualPct).toBeNull();
  });

  it('annualizes over the years held, the same as CAGR', () => {
    // 1.5^(1/4) − 1 = 10.668%
    expect(roi({ invested: 10_000, returned: 15_000, years: 4 }).annualPct).toBeCloseTo(10.668, 3);
  });

  it('shows a loss as a negative return', () => {
    const r = roi({ invested: 10_000, returned: 8_000, years: 2 });
    expect(r.gain).toBe(-2_000);
    expect(r.roiPct).toBeCloseTo(-20, 9);
    expect(r.annualPct).toBeCloseTo(-10.557, 3);
  });

  it('needs something invested', () => {
    expect(() => roi({ invested: 0, returned: 100 })).toThrow(/invested/);
  });
});
