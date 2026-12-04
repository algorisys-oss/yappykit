import { describe, it, expect } from 'vitest';
import { parseJson } from './parse';
import { printJson } from './print';
import { flattenJson, unflattenJson } from './flatten';

const flat = (text: string, opts?: Parameters<typeof flattenJson>[1]) => {
  const r = flattenJson(parseJson(text), opts);
  return { text: printJson(r.value, ''), clashes: r.clashes };
};
const unflat = (text: string, opts?: Parameters<typeof unflattenJson>[1]) => printJson(unflattenJson(parseJson(text), opts), '');

describe('flattenJson', () => {
  it('turns nested objects and arrays into dot paths', () => {
    expect(flat('{"user":{"name":"Ada","tags":["x","y"]},"ok":true}').text).toBe(
      '{"user.name":"Ada","user.tags.0":"x","user.tags.1":"y","ok":true}',
    );
  });

  it('writes array indexes in brackets when asked, and uses another separator', () => {
    expect(flat('{"a":{"b":[{"c":1}]}}', { arrays: 'brackets' }).text).toBe('{"a.b[0].c":1}');
    expect(flat('{"a":{"b":1}}', { separator: '/' }).text).toBe('{"a/b":1}');
  });

  it('keeps empty objects and arrays as values, so nothing disappears', () => {
    expect(flat('{"a":{},"b":[]}').text).toBe('{"a":{},"b":[]}');
  });

  it('flattens a top-level array', () => {
    expect(flat('[{"a":1},{"a":2}]').text).toBe('{"0.a":1,"1.a":2}');
  });

  it('keeps big numbers as written', () => {
    expect(flat('{"a":{"id":12345678901234567890}}').text).toBe('{"a.id":12345678901234567890}');
  });

  it('lists keys that come out twice because a key already contains the separator', () => {
    expect(flat('{"a.b":1,"a":{"b":2}}').clashes).toEqual(['a.b']);
  });

  it('refuses a single value: there is nothing to flatten', () => {
    expect(() => flattenJson(parseJson('42'))).toThrow(/object or an array/);
  });
});

describe('unflattenJson', () => {
  it('rebuilds nesting, and arrays from runs of 0, 1, 2 …', () => {
    expect(unflat('{"user.name":"Ada","user.tags.0":"x","user.tags.1":"y","ok":true}')).toBe(
      '{"user":{"name":"Ada","tags":["x","y"]},"ok":true}',
    );
  });

  it('reads bracket indexes too', () => {
    expect(unflat('{"a.b[0].c":1,"a.b[1].c":2}')).toBe('{"a":{"b":[{"c":1},{"c":2}]}}');
  });

  it('keeps numeric keys as an object when they are not a run from 0', () => {
    expect(unflat('{"codes.200":"OK","codes.404":"Not Found"}')).toBe('{"codes":{"200":"OK","404":"Not Found"}}');
  });

  it('can keep every key as an object key', () => {
    expect(unflat('{"a.0":"x"}', { arrays: false })).toBe('{"a":{"0":"x"}}');
  });

  it('uses another separator', () => {
    expect(unflat('{"a/b":1}', { separator: '/' })).toBe('{"a":{"b":1}}');
  });

  it('undoes flattenJson exactly, empty containers included', () => {
    const src = '{"a":{"b":[1,{"c":[]},{}],"d":null},"e":"x","f":12345678901234567890}';
    expect(printJson(unflattenJson(flattenJson(parseJson(src)).value), '')).toBe(src);
  });

  it('explains a key that is both a value and a parent', () => {
    expect(() => unflattenJson(parseJson('{"a":1,"a.b":2}'))).toThrow(/"a\.b" needs "a" to hold an object, but "a" is already 1/);
  });

  it('needs an object of paths', () => {
    expect(() => unflattenJson(parseJson('[1]'))).toThrow(/object/);
  });
});
