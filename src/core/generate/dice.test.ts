import { describe, it, expect } from 'vitest';
import type { RandomBytes } from './random';
import { diceStats, flipCoins, parseDice, rollDice } from './dice';

/** A byte source that replays a fixed list, so the draws are checkable by hand. */
const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

describe('reading dice notation', () => {
  it('reads counts, sides, keeps and modifiers', () => {
    expect(parseDice('3d6+2')).toEqual([
      { kind: 'dice', sign: 1, count: 3, sides: 6, keep: null, text: '3d6' },
      { kind: 'flat', sign: 1, value: 2, text: '2' },
    ]);
    expect(parseDice('D20')[0]).toMatchObject({ count: 1, sides: 20 });
    expect(parseDice('d%')[0]).toMatchObject({ sides: 100 });
    expect(parseDice('4d6 dl1')[0]).toMatchObject({ keep: { highest: true, n: 3 } });
    expect(parseDice('2d20kl1')[0]).toMatchObject({ keep: { highest: false, n: 1 } });
    expect(parseDice('1d8 - 1d4')[1]).toMatchObject({ sign: -1, sides: 4 });
  });

  it('explains what is wrong with bad notation', () => {
    expect(() => parseDice('')).toThrow('Type some dice');
    expect(() => parseDice('3x6')).toThrow('not dice notation');
    expect(() => parseDice('2d6 3')).toThrow('not dice notation');
    expect(() => parseDice('1d1')).toThrow('at least 2 sides');
    expect(() => parseDice('101d6')).toThrow('100 dice');
    expect(() => parseDice('2d6kh3')).toThrow('only 2');
  });
});

describe('rolling', () => {
  it('rolls each die from the crypto source and adds the modifier', () => {
    // d6: a byte below 252 is kept and taken mod 6, so 0, 5, 2 roll 1, 6, 3.
    const r = rollDice('3d6+2', replay(0, 5, 2));
    expect(r.groups[0]!.rolls).toEqual([1, 6, 3]);
    expect(r.total).toBe(12);
    expect(r.min).toBe(5);
    expect(r.max).toBe(20);
    expect(r.average).toBe(12.5);
    expect(r.breakdown).toBe('3d6 [1, 6, 3] + 2 = 12');
  });

  it('keeps the highest dice and marks the dropped ones', () => {
    const r = rollDice('4d6kh3', replay(0, 5, 2, 3));
    expect(r.groups[0]!.rolls).toEqual([1, 6, 3, 4]);
    expect(r.groups[0]!.kept).toEqual([false, true, true, true]);
    expect(r.total).toBe(13);
    expect(r.average).toBeNull();
    expect(r.breakdown).toBe('4d6kh3 [(1), 6, 3, 4] = 13');
  });

  it('subtracts a negative group', () => {
    const r = rollDice('1d8-1d4', replay(7, 1));
    expect(r.total).toBe(8 - 2);
    expect(r.min).toBe(1 - 4);
  });
});

describe('what a notation can produce', () => {
  it('gives the range and average without rolling', () => {
    expect(diceStats(parseDice('2d6+100'))).toEqual({ min: 102, max: 112, average: 107 });
    expect(diceStats(parseDice('4d6dl1'))).toEqual({ min: 3, max: 18, average: null });
  });
});

describe('coins', () => {
  it('flips heads for an even byte and tails for an odd one', () => {
    expect(flipCoins(3, replay(0, 1, 2))).toEqual(['Heads', 'Tails', 'Heads']);
  });
});
