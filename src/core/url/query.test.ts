import { describe, it, expect } from 'vitest';
import { buildQuery, decodeQueryPart, joinUrl, parseQuery, queryToJson } from './query';

describe('decoding one part of a query string', () => {
  it('reads + as a space and percent escapes as UTF-8', () => {
    expect(decodeQueryPart('caf%C3%A9+au+lait')).toEqual({ text: 'café au lait', problems: [] });
  });

  it('keeps a broken escape as typed and names it, decoding the rest', () => {
    const r = decodeQueryPart('100%+sure%20now');
    expect(r.text).toBe('100% sure now');
    expect(r.problems).toEqual(['"%" at position 4 is not a percent sign followed by two hex digits']);
  });

  it('keeps escapes that are not UTF-8 as typed and names them', () => {
    const r = decodeQueryPart('caf%E9');
    expect(r.text).toBe('caf%E9');
    expect(r.problems[0]).toMatch(/"%E9" at position 4 is not UTF-8/);
  });
});

describe('parsing a query string', () => {
  it('accepts a bare query, with or without the ?', () => {
    expect(parseQuery('a=1&b=2').params.map((p) => [p.key, p.value])).toEqual([['a', '1'], ['b', '2']]);
    expect(parseQuery('?a=1').params.map((p) => [p.key, p.value])).toEqual([['a', '1']]);
  });

  it('takes the query out of a whole URL, ignoring the fragment', () => {
    const r = parseQuery('https://shop.example/search?q=red+shoes&size=9#reviews');
    expect(r.params.map((p) => [p.key, p.value])).toEqual([['q', 'red shoes'], ['size', '9']]);
  });

  it('keeps order, flags repeated keys and notes keys with no =', () => {
    const r = parseQuery('tag=a&debug&tag=b&empty=');
    expect(r.params).toEqual([
      { key: 'tag', value: 'a', repeated: true, hasValue: true, problems: [] },
      { key: 'debug', value: '', repeated: false, hasValue: false, problems: [] },
      { key: 'tag', value: 'b', repeated: true, hasValue: true, problems: [] },
      { key: 'empty', value: '', repeated: false, hasValue: true, problems: [] },
    ]);
  });

  it('skips empty pieces from doubled or trailing &', () => {
    expect(parseQuery('a=1&&b=2&').params).toHaveLength(2);
  });

  it('decodes keys too, and a value may contain =', () => {
    expect(parseQuery('filter%5Bcolor%5D=a%3Db=c').params[0]).toMatchObject({ key: 'filter[color]', value: 'a=b=c' });
  });

  it('turns repeated keys into arrays in the JSON view', () => {
    expect(queryToJson(parseQuery('tag=a&x=1&tag=b').params)).toEqual({ tag: ['a', 'b'], x: '1' });
  });

  it('returns nothing for empty input or a URL with no query', () => {
    expect(parseQuery('').params).toEqual([]);
    expect(parseQuery('https://example.com/path').params).toEqual([]);
  });
});

describe('building a query string', () => {
  it('encodes every key and value, including & = and non-ASCII', () => {
    expect(buildQuery([{ key: 'q', value: 'fish & chips' }, { key: 'city', value: 'Zürich' }], 'percent')).toBe(
      'q=fish%20%26%20chips&city=Z%C3%BCrich',
    );
  });

  it('writes spaces as + in form style', () => {
    expect(buildQuery([{ key: 'q', value: 'fish & chips' }], 'plus')).toBe('q=fish+%26+chips');
    // A real + must then be escaped, or it would read back as a space.
    expect(buildQuery([{ key: 'sum', value: '1+1' }], 'plus')).toBe('sum=1%2B1');
  });

  it('skips rows with no key, and keeps a key with an empty value', () => {
    expect(buildQuery([{ key: '', value: 'x' }, { key: 'flag', value: '' }], 'percent')).toBe('flag=');
  });

  it('round-trips through the parser', () => {
    const rows = [{ key: 'a b', value: 'c+d=é' }, { key: 'a b', value: '100%' }];
    for (const style of ['plus', 'percent'] as const) {
      expect(parseQuery(buildQuery(rows, style)).params.map((p) => ({ key: p.key, value: p.value }))).toEqual(rows);
    }
  });
});

describe('joining a base URL and a query', () => {
  it('adds ?, or & when the base already has a query, and keeps the fragment last', () => {
    expect(joinUrl('https://example.com/search', 'q=1')).toBe('https://example.com/search?q=1');
    expect(joinUrl('https://example.com/search?lang=en', 'q=1')).toBe('https://example.com/search?lang=en&q=1');
    expect(joinUrl('https://example.com/a#top', 'q=1')).toBe('https://example.com/a?q=1#top');
    expect(joinUrl('https://example.com/a?', 'q=1')).toBe('https://example.com/a?q=1');
  });

  it('gives just the query, with its ?, when there is no base', () => {
    expect(joinUrl('', 'q=1')).toBe('?q=1');
    expect(joinUrl('https://example.com/', '')).toBe('https://example.com/');
  });
});
