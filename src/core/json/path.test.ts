import { describe, it, expect } from 'vitest';
import { formatPath, jsonPointer } from './path';

describe('formatPath', () => {
  it('writes identifiers with dots and everything else in brackets', () => {
    expect(formatPath([])).toBe('$');
    expect(formatPath(['store', 'book', 0, 'title'])).toBe('$.store.book[0].title');
    expect(formatPath(['first name', "it's", '2x', '$ok'])).toBe('$["first name"]["it\'s"]["2x"].$ok');
  });
});

describe('jsonPointer', () => {
  it('escapes ~ and / as RFC 6901 says', () => {
    expect(jsonPointer([])).toBe('');
    expect(jsonPointer(['a/b', 'm~n', 0])).toBe('/a~1b/m~0n/0');
  });
});
