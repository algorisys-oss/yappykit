import { describe, it, expect } from 'vitest';
import { buildSearch, looksSlow } from './find-replace';
import { runRegex } from '../regex/run';

const replace = (text: string, find: string, replaceWith: string, o: Parameters<typeof buildSearch>[2] = {}) => {
  const built = buildSearch(find, replaceWith, o);
  if ('error' in built) throw new Error(built.error);
  const r = runRegex({ ...built, text, mode: 'replace' });
  if (!r.ok) throw new Error(r.error);
  return { output: r.output, count: r.count };
};

describe('buildSearch', () => {
  it('finds plain text literally, dots and brackets included', () => {
    expect(replace('a.b axb (c)', 'a.b', 'X')).toEqual({ output: 'X axb (c)', count: 1 });
    expect(replace('(c) c', '(c)', '©').output).toBe('© c');
  });

  it('ignores case unless told to match it', () => {
    expect(replace('Cat cat CAT', 'cat', 'dog').count).toBe(3);
    expect(replace('Cat cat CAT', 'cat', 'dog', { matchCase: true })).toEqual({ output: 'Cat dog CAT', count: 1 });
  });

  it('matches whole words only, accented letters counting as letters', () => {
    expect(replace('cat category bobcat cat.', 'cat', 'dog', { wholeWord: true }).output).toBe('dog category bobcat dog.');
    expect(replace('café cafés', 'café', 'X', { wholeWord: true }).output).toBe('X cafés');
  });

  it('treats $ in a plain replacement as a dollar sign', () => {
    expect(replace('price', 'price', '$1 and $&').output).toBe('$1 and $&');
  });

  it('runs the worked regex example: swap "Last, First" to "First Last"', () => {
    expect(replace('Lovelace, Ada\nHopper, Grace', '^(\\w+), (\\w+)$', '$2 $1', { regex: true }).output).toBe(
      'Ada Lovelace\nGrace Hopper',
    );
  });

  it('reports a broken pattern instead of throwing', () => {
    expect(buildSearch('(a', '', { regex: true })).toHaveProperty('error');
  });

  it('asks for nothing when the search is empty', () => {
    expect(buildSearch('', 'x', {})).toEqual({ error: '' });
  });
});

describe('looksSlow', () => {
  it('flags nested repeats, the shape behind catastrophic backtracking', () => {
    expect(looksSlow('(a+)+$')).toBe(true);
    expect(looksSlow('(\\w*)*x')).toBe(true);
    expect(looksSlow('(a|aa)+b')).toBe(false);
    expect(looksSlow('\\d+-\\d+')).toBe(false);
  });
});
