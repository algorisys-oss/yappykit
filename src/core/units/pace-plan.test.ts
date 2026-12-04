import { describe, it, expect } from 'vitest';
import { racesAtPace, toKm, toPerKm } from './pace-plan';

describe('miles and kilometres', () => {
  it('turns a distance in miles into kilometres', () => {
    expect(toKm(26.2, 'mi')).toBeCloseTo(42.1648, 4);
    expect(toKm(10, 'km')).toBe(10);
  });

  it('turns a pace per mile into a pace per kilometre', () => {
    expect(toPerKm(480, 'mi')).toBeCloseTo(298.258, 3);
    expect(toPerKm(300, 'km')).toBe(300);
  });
});

describe('race times at an even pace', () => {
  it('multiplies the pace by each race distance', () => {
    const at5 = racesAtPace(300);
    expect(at5.map((r) => r.race.id)).toEqual(['mile', '5k', '10k', 'half', 'marathon']);
    expect(at5.find((r) => r.race.id === '5k')!.timeS).toBe(1500);
    expect(at5.find((r) => r.race.id === 'marathon')!.timeS).toBeCloseTo(12_658.5, 6);
  });

  it('refuses a pace that is not more than zero', () => {
    expect(() => racesAtPace(0)).toThrow(/more than zero/);
  });
});
