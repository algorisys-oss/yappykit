import { describe, it, expect } from 'vitest';
import { runRegex, highlightSegments, MAX_MATCHES } from './run';

describe('runRegex', () => {
  it('finds every match with g, with numbered and named groups', () => {
    const r = runRegex({ pattern: '(?<y>\\d{4})-(\\d{2})', flags: 'g', text: 'a 2024-05 b 1999-12', mode: 'match' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.matches).toEqual([
      { index: 2, end: 9, text: '2024-05', groups: ['2024', '05'], named: { y: '2024' } },
      { index: 12, end: 19, text: '1999-12', groups: ['1999', '12'], named: { y: '1999' } },
    ]);
    expect(r.groupNames).toEqual(['y']);
    expect(r.truncated).toBe(false);
  });

  it('finds only the first match without g, as JavaScript does', () => {
    const r = runRegex({ pattern: 'a', flags: '', text: 'banana', mode: 'match' });
    expect(r.ok && r.matches.map((m) => m.index)).toEqual([1]);
  });

  it('steps past empty matches instead of looping forever', () => {
    const r = runRegex({ pattern: 'x*', flags: 'g', text: 'ab', mode: 'match' });
    expect(r.ok && r.matches.map((m) => [m.index, m.text])).toEqual([
      [0, ''],
      [1, ''],
      [2, ''],
    ]);
  });

  it('steps past an empty match by a whole emoji with the u flag', () => {
    const r = runRegex({ pattern: '', flags: 'gu', text: '😀a', mode: 'match' });
    expect(r.ok && r.matches.map((m) => m.index)).toEqual([0, 2, 3]);
  });

  it('reports an unmatched group as undefined, not as an empty string', () => {
    const r = runRegex({ pattern: 'a(b)?', flags: '', text: 'a', mode: 'match' });
    expect(r.ok && r.matches[0]!.groups).toEqual([undefined]);
  });

  it('stops listing at the cap and says so', () => {
    const r = runRegex({ pattern: '.', flags: 'gs', text: 'x'.repeat(MAX_MATCHES + 5), mode: 'match' });
    expect(r.ok && r.matches.length).toBe(MAX_MATCHES);
    expect(r.ok && r.truncated).toBe(true);
    expect(r.ok && r.count).toBe(MAX_MATCHES + 5);
  });

  it('replaces with $1, $<name> and $&, the way String.replace does', () => {
    const r = runRegex({ pattern: '(?<w>\\w+)@(\\w+)', flags: 'g', text: 'ann@x bob@y', mode: 'replace', replacement: '$2:$<w> [$&]' });
    expect(r.ok && r.output).toBe('x:ann [ann@x] y:bob [bob@y]');
  });

  it('splits, keeping captured separators as split() does', () => {
    expect(runRegex({ pattern: '\\s*,\\s*', flags: '', text: 'a , b,c', mode: 'split' })).toMatchObject({ ok: true, parts: ['a', 'b', 'c'] });
    expect(runRegex({ pattern: '(-)', flags: '', text: 'a-b', mode: 'split' })).toMatchObject({ ok: true, parts: ['a', '-', 'b'] });
  });

  it('extracts whole matches or one group, one per line, skipping unmatched groups', () => {
    const text = 'id=7; id=42; name=x';
    expect(runRegex({ pattern: 'id=(\\d+)', flags: 'g', text, mode: 'extract', group: 0 })).toMatchObject({ output: 'id=7\nid=42' });
    expect(runRegex({ pattern: 'id=(\\d+)', flags: 'g', text, mode: 'extract', group: 1 })).toMatchObject({ output: '7\n42' });
    expect(runRegex({ pattern: '(?<n>\\d+)|x', flags: 'g', text, mode: 'extract', group: 'n' })).toMatchObject({ output: '7\n42' });
  });

  it('extracts every match even without g, because a list of one is rarely what anyone wants', () => {
    expect(runRegex({ pattern: '\\d', flags: '', text: '1 2', mode: 'extract', group: 0 })).toMatchObject({ output: '1\n2' });
  });

  it('turns a bad pattern into its error message', () => {
    const r = runRegex({ pattern: '(a', flags: 'g', text: 'a', mode: 'match' });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toMatch(/Invalid regular expression/i);
  });

  it('refuses flags JavaScript does not have', () => {
    const r = runRegex({ pattern: 'a', flags: 'gx', text: 'a', mode: 'match' });
    expect(!r.ok && r.error).toMatch(/flag/i);
  });
});

describe('highlightSegments', () => {
  it('splits text into plain and matched runs', () => {
    expect(
      highlightSegments('ab12cd3', [
        { index: 2, end: 4 },
        { index: 6, end: 7 },
      ]),
    ).toEqual([
      { text: 'ab', match: -1 },
      { text: '12', match: 0 },
      { text: 'cd', match: -1 },
      { text: '3', match: 1 },
    ]);
  });

  it('drops empty matches, which have nothing to colour', () => {
    expect(highlightSegments('ab', [{ index: 1, end: 1 }])).toEqual([{ text: 'ab', match: -1 }]);
  });
});
