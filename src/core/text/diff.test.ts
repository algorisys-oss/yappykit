import { describe, it, expect } from 'vitest';
import { diffSequence, diffLines, diffStats, unifiedDiff } from './diff';

const rebuild = <T>(ops: { type: string; value: T }[], side: 'a' | 'b') =>
  ops.filter((o) => o.type === 'same' || o.type === (side === 'a' ? 'del' : 'add')).map((o) => o.value);

describe('diffSequence', () => {
  it('finds a shortest edit script (Myers’ own example: 5 edits)', () => {
    const a = [...'ABCABBA'];
    const b = [...'CBABAC'];
    const ops = diffSequence(a, b);
    expect(ops.filter((o) => o.type !== 'same')).toHaveLength(5);
    expect(rebuild(ops, 'a')).toEqual(a);
    expect(rebuild(ops, 'b')).toEqual(b);
  });

  it('is minimal: matches an LCS table on 300 random pairs', () => {
    let seed = 7;
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const word = () => Array.from({ length: Math.floor(rand() * 12) }, () => 'abc'[Math.floor(rand() * 3)]!);
    for (let t = 0; t < 300; t++) {
      const a = word();
      const b = word();
      const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
      for (let i = 1; i <= a.length; i++)
        for (let j = 1; j <= b.length; j++)
          lcs[i]![j] = a[i - 1] === b[j - 1] ? lcs[i - 1]![j - 1]! + 1 : Math.max(lcs[i - 1]![j]!, lcs[i]![j - 1]!);
      const ops = diffSequence(a, b);
      expect(ops.filter((o) => o.type === 'same')).toHaveLength(lcs[a.length]![b.length]!);
      expect(rebuild(ops, 'a')).toEqual(a);
      expect(rebuild(ops, 'b')).toEqual(b);
    }
  });

  it('handles empty sides', () => {
    expect(diffSequence([], ['x'])).toEqual([{ type: 'add', value: 'x' }]);
    expect(diffSequence(['x'], [])).toEqual([{ type: 'del', value: 'x' }]);
    expect(diffSequence([], [])).toEqual([]);
  });

  it('still returns a correct, if longer, script when the inputs share almost nothing', () => {
    const a = Array.from({ length: 3000 }, (_, i) => `a${i}`);
    const b = Array.from({ length: 3000 }, (_, i) => `b${i}`);
    const ops = diffSequence(a, b, { maxEdits: 100 });
    expect(rebuild(ops, 'a')).toEqual(a);
    expect(rebuild(ops, 'b')).toEqual(b);
  });
});

describe('diffLines', () => {
  it('marks lines kept, removed and added, with their line numbers', () => {
    const lines = diffLines('one\ntwo\nthree', 'one\n2\nthree\nfour');
    expect(lines.map((l) => [l.type, l.text, l.oldLine, l.newLine])).toEqual([
      ['same', 'one', 1, 1],
      ['del', 'two', 2, undefined],
      ['add', '2', undefined, 2],
      ['same', 'three', 3, 3],
      ['add', 'four', undefined, 4],
    ]);
  });

  it('shows which words changed inside a changed line', () => {
    const [del, add] = diffLines('the quick brown fox', 'the slow brown fox');
    expect(del!.parts).toEqual([
      { text: 'the ', changed: false },
      { text: 'quick', changed: true },
      { text: ' brown fox', changed: false },
    ]);
    expect(add!.parts).toEqual([
      { text: 'the ', changed: false },
      { text: 'slow', changed: true },
      { text: ' brown fox', changed: false },
    ]);
  });

  it('can ignore whitespace and case', () => {
    expect(diffStats(diffLines('a  b\nX', 'a b \nx', { ignoreWhitespace: true, ignoreCase: true }))).toEqual({
      added: 0, removed: 0, same: 2,
    });
    expect(diffStats(diffLines('a  b', 'a b'))).toEqual({ added: 1, removed: 1, same: 0 });
  });

  it('treats a final line break as the end of the last line, not an extra empty line', () => {
    expect(diffStats(diffLines('a\nb\n', 'a\nb'))).toEqual({ added: 0, removed: 0, same: 2 });
    expect(diffLines('a\r\nb', 'a\nb').every((l) => l.type === 'same')).toBe(true);
  });
});

describe('unifiedDiff', () => {
  it('writes the familiar - and + lines', () => {
    expect(unifiedDiff(diffLines('one\ntwo', 'one\n2'))).toBe(' one\n-two\n+2');
  });
});
