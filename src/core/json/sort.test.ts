import { describe, it, expect } from 'vitest';
import { parseJson } from './parse';
import { printJson } from './print';
import { sortKeys } from './sort';

const sorted = (text: string, opts?: Parameters<typeof sortKeys>[1]) => printJson(sortKeys(parseJson(text), opts), '');

describe('sortKeys', () => {
  it('sorts keys at every level, and leaves array order alone', () => {
    expect(sorted('{"b":1,"a":{"d":[{"z":1,"y":2},3,1],"c":2}}')).toBe('{"a":{"c":2,"d":[{"y":2,"z":1},3,1]},"b":1}');
  });

  it('sorts by character code by default: capitals first, "10" before "2"', () => {
    expect(sorted('{"b":1,"B":2,"2":3,"10":4}')).toBe('{"10":4,"2":3,"B":2,"b":1}');
  });

  it('sorts naturally when asked: ignoring case, 2 before 10', () => {
    expect(sorted('{"b":1,"C":2,"item10":3,"item2":4}', { compare: 'natural' })).toBe('{"b":1,"C":2,"item2":4,"item10":3}');
  });

  it('sorts Z to A', () => {
    expect(sorted('{"a":1,"c":2,"b":3}', { order: 'desc' })).toBe('{"c":2,"b":3,"a":1}');
  });

  it('is stable: duplicate keys keep their original order', () => {
    expect(sorted('{"b":0,"a":1,"a":2}')).toBe('{"a":1,"a":2,"b":0}');
    expect(sorted('{"b":0,"a":1,"a":2}', { order: 'desc' })).toBe('{"b":0,"a":1,"a":2}');
  });

  it('keeps big numbers as written', () => {
    expect(sorted('{"z":12345678901234567890,"a":1}')).toBe('{"a":1,"z":12345678901234567890}');
  });
});
