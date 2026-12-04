import { describe, it, expect } from 'vitest';
import { parseJson } from './parse';
import { diffJson, diffReport } from './diff';

const d = (a: string, b: string) => diffJson(parseJson(a), parseJson(b));

describe('diffJson', () => {
  it('lists added, removed and changed paths, ignoring key order', () => {
    const changes = d('{"a":1,"b":{"c":true,"d":"x"},"e":0}', '{"b":{"d":"y","c":true},"a":1,"f":[1]}');
    expect(changes.map((c) => [c.kind, c.path])).toEqual([
      ['changed', ['b', 'd']],
      ['removed', ['e']],
      ['added', ['f']],
    ]);
  });

  it('compares arrays by position', () => {
    expect(d('[1,2,3]', '[1,3]').map((c) => [c.kind, c.path])).toEqual([
      ['changed', [1]],
      ['removed', [2]],
    ]);
    expect(d('[1]', '[1,{"a":1}]').map((c) => [c.kind, c.path])).toEqual([['added', [1]]]);
  });

  it('treats the same number written differently as equal, and tells big numbers apart', () => {
    expect(d('[1.50, 100, 0]', '[1.5, 1e2, -0]')).toEqual([]);
    expect(d('[12345678901234567890]', '[12345678901234567891]')).toHaveLength(1);
  });

  it('reports a change of type at that path, not inside it', () => {
    expect(d('{"a":{"b":1}}', '{"a":[1]}').map((c) => [c.kind, c.path])).toEqual([['changed', ['a']]]);
  });

  it('finds nothing in identical documents', () => {
    expect(d('{"a":[1,{"b":null}]}', '{ "a" : [ 1 , { "b" : null } ] }')).toEqual([]);
  });

  it('uses the last of duplicate keys, as JSON.parse does', () => {
    expect(d('{"a":1,"a":2}', '{"a":2}')).toEqual([]);
  });
});

describe('diffReport', () => {
  it('writes one line per change with its path and values', () => {
    expect(diffReport(d('{"a":1,"b":"x","c":[true]}', '{"a":2,"c":[true],"d":null}'))).toBe(
      ['~ $.a: 1 → 2', '- $.b: "x"', '+ $.d: null'].join('\n'),
    );
  });
});
