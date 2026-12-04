import { describe, expect, it } from 'vitest';
import { groupChoices, tidyList } from './lists';

describe('groupChoices', () => {
  it('offers the whole match, each numbered group and each named group', () => {
    expect(groupChoices(2, ['year'])).toEqual([
      { value: 'n:0', label: 'Whole match' },
      { value: 'n:1', label: 'Group 1' },
      { value: 'n:2', label: 'Group 2' },
      { value: 's:year', label: 'Group <year>' },
    ]);
  });
  it('offers only the whole match when the pattern has no groups', () => {
    expect(groupChoices(0, [])).toEqual([{ value: 'n:0', label: 'Whole match' }]);
  });
});

describe('tidyList', () => {
  const values = [' a ', 'b', '', 'a', undefined, 'B'];

  it('keeps everything as it came by default, an unmatched group as an empty line', () => {
    expect(tidyList(values, {})).toEqual([' a ', 'b', '', 'a', '', 'B']);
  });
  it('trims, then drops what is empty', () => {
    expect(tidyList(values, { trim: true, dropEmpty: true })).toEqual(['a', 'b', 'a', 'B']);
  });
  it('keeps the first of each repeated value, case sensitive', () => {
    expect(tidyList(values, { trim: true, dropEmpty: true, unique: true })).toEqual(['a', 'b', 'B']);
  });
  it('compares untrimmed values when trim is off', () => {
    expect(tidyList([' a', 'a'], { unique: true })).toEqual([' a', 'a']);
  });
});
