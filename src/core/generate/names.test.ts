import { describe, it, expect } from 'vitest';
import type { RandomBytes } from './random';
import { FIRST_NAMES, LAST_NAMES, generateNames } from './names';

/** A byte source that replays a fixed list, so the draws are checkable by hand. */
const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

describe('random names', () => {
  it('builds full names from the lists', () => {
    const [name] = generateNames('full', 1, replay(0, 0));
    expect(name).toBe(`${FIRST_NAMES[0]} ${LAST_NAMES[0]}`);
  });

  it('makes first names only', () => {
    expect(generateNames('first', 1, replay(1))).toEqual([FIRST_NAMES[1]]);
  });

  it('makes usernames of lowercase letters, an underscore and two digits', () => {
    for (const u of generateNames('username', 20)) expect(u).toMatch(/^[a-z]+_[a-z]+\d{2}$/);
  });

  it('never repeats a name within one batch', () => {
    const names = generateNames('full', 100);
    expect(new Set(names).size).toBe(100);
  });

  it('keeps the count between 1 and 100', () => {
    expect(() => generateNames('full', 0)).toThrow('1 to 100');
    expect(() => generateNames('full', 101)).toThrow('1 to 100');
  });

  it('has no duplicate entries in its lists', () => {
    expect(new Set(FIRST_NAMES).size).toBe(FIRST_NAMES.length);
    expect(new Set(LAST_NAMES).size).toBe(LAST_NAMES.length);
  });
});
