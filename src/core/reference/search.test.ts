import { describe, it, expect } from 'vitest';
import { searchReference, type RefEntry } from './search';

const ENTRIES: RefEntry[] = [
  { id: '200', code: '200', title: 'OK', text: 'The request worked.' },
  { id: '404', code: '404', title: 'Not Found', text: 'Nothing lives at this URL.', keywords: 'missing page' },
  { id: '418', code: '418', title: "I'm a teapot", text: 'An April Fools joke from 1998.', details: [{ label: 'Spec', value: 'RFC 2324' }] },
];

describe('searching a reference table', () => {
  it('returns everything, in order, for an empty query', () => {
    expect(searchReference(ENTRIES, '').map((e) => e.id)).toEqual(['200', '404', '418']);
    expect(searchReference(ENTRIES, '   ').map((e) => e.id)).toEqual(['200', '404', '418']);
  });

  it('matches the code, the title, the text, the details and the keywords, ignoring case', () => {
    expect(searchReference(ENTRIES, '404').map((e) => e.id)).toEqual(['404']);
    expect(searchReference(ENTRIES, 'teapot').map((e) => e.id)).toEqual(['418']);
    expect(searchReference(ENTRIES, 'REQUEST').map((e) => e.id)).toEqual(['200']);
    expect(searchReference(ENTRIES, 'rfc 2324').map((e) => e.id)).toEqual(['418']);
    expect(searchReference(ENTRIES, 'missing').map((e) => e.id)).toEqual(['404']);
  });

  it('needs every word, in any order', () => {
    expect(searchReference(ENTRIES, 'found not').map((e) => e.id)).toEqual(['404']);
    expect(searchReference(ENTRIES, 'not teapot')).toEqual([]);
  });

  it('puts an exact code match first', () => {
    const entries: RefEntry[] = [
      { id: 'a', code: '1404', title: 'x' },
      { id: 'b', code: '404', title: 'y' },
    ];
    expect(searchReference(entries, '404').map((e) => e.id)).toEqual(['b', 'a']);
  });

  it('ignores accents, so "cafe" finds "café"', () => {
    expect(searchReference([{ id: 'c', code: 'é', title: 'Café' }], 'cafe').map((e) => e.id)).toEqual(['c']);
  });
});
