import { describe, it, expect } from 'vitest';
import { economyFromL100 } from './fuel-economy';
import { litresPer100km } from './running-cost';

describe('fuel economy in every unit', () => {
  it('turns litres per 100 km into the other three units', () => {
    const e = economyFromL100(5);
    expect(e.l100km).toBe(5);
    expect(e.kml).toBe(20);
    // 235.2146 / 5 and 282.481 / 5
    expect(e.mpgUs).toBeCloseTo(47.04, 2);
    expect(e.mpgUk).toBeCloseTo(56.5, 2);
  });

  it('round-trips with litresPer100km', () => {
    const e = economyFromL100(litresPer100km(30, 'mpg-us'));
    expect(e.mpgUs).toBeCloseTo(30, 9);
    expect(economyFromL100(litresPer100km(40, 'mpg-uk')).mpgUk).toBeCloseTo(40, 9);
  });

  it('refuses zero', () => {
    expect(() => economyFromL100(0)).toThrow(/above zero/);
  });
});
