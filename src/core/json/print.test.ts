import { describe, it, expect } from 'vitest';
import { formatJson, minifyJson } from './print';

describe('formatJson', () => {
  const src = '{"a":1,"b":[true,null,{"c":"x"}],"e":{},"f":[]}';

  it('indents with two spaces by default, keeping empty containers on one line', () => {
    expect(formatJson(src)).toBe(
      '{\n  "a": 1,\n  "b": [\n    true,\n    null,\n    {\n      "c": "x"\n    }\n  ],\n  "e": {},\n  "f": []\n}',
    );
  });

  it('indents with four spaces or a tab', () => {
    expect(formatJson('[1]', { indent: '    ' })).toBe('[\n    1\n]');
    expect(formatJson('{"a":[1]}', { indent: '\t' })).toBe('{\n\t"a": [\n\t\t1\n\t]\n}');
  });

  it('matches JSON.stringify for ordinary input', () => {
    const v = { name: 'Ada', tags: ['x', 'y'], n: -1.5, ok: false, nested: { deep: [[1], []] } };
    expect(formatJson(JSON.stringify(v))).toBe(JSON.stringify(v, null, 2));
  });

  it('never changes a big or precise number', () => {
    const big = '{"id":12345678901234567890,"price":0.10000000000000000001,"e":1E400}';
    expect(formatJson(big)).toBe('{\n  "id": 12345678901234567890,\n  "price": 0.10000000000000000001,\n  "e": 1E400\n}');
  });

  it('keeps key order, numeric-looking keys included', () => {
    expect(formatJson('{"b":1,"2":2}')).toBe('{\n  "b": 1,\n  "2": 2\n}');
  });

  it('throws the parse error, with its line and column', () => {
    expect(() => formatJson('{"a":1,}')).toThrow(/Line 1, column 7: .*trailing comma/i);
  });
});

describe('minifyJson', () => {
  it('removes all whitespace outside strings', () => {
    expect(minifyJson('{\n  "a b": [ 1, 2 ],\n  "c": " x "\n}')).toBe('{"a b":[1,2],"c":" x "}');
  });

  it('never changes a big number', () => {
    expect(minifyJson('[ 9007199254740993 , -0.0 ]')).toBe('[9007199254740993,-0.0]');
  });
});
