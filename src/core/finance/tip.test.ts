import { describe, it, expect } from 'vitest';
import { splitBill } from './tip';

describe('tip and split', () => {
  it('adds the tip and splits the total evenly', () => {
    const r = splitBill({ bill: 84, tipPct: 15, people: 3, roundUp: false });
    expect(r.tip).toBeCloseTo(12.6, 10);
    expect(r.total).toBeCloseTo(96.6, 10);
    expect(r.perPerson).toBeCloseTo(32.2, 10);
    expect(r.tipPerPerson).toBeCloseTo(4.2, 10);
  });

  it('rounds each share up to a whole amount, and says what the tip became', () => {
    const r = splitBill({ bill: 84, tipPct: 15, people: 3, roundUp: true });
    expect(r.perPerson).toBe(33);
    expect(r.total).toBe(99);
    expect(r.tip).toBeCloseTo(15, 10);
    expect(r.effectiveTipPct).toBeCloseTo(17.857, 3);
  });

  it('handles one person and no tip', () => {
    const r = splitBill({ bill: 20, tipPct: 0, people: 1, roundUp: false });
    expect(r.total).toBe(20);
    expect(r.perPerson).toBe(20);
  });

  it('refuses zero people', () => {
    expect(() => splitBill({ bill: 20, tipPct: 10, people: 0, roundUp: false })).toThrow(/at least one/);
  });
});
