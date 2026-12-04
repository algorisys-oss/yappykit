import { describe, it, expect } from 'vitest';
import { readProfile, writeProfile, type Profile } from './profile';

const me: Profile = {
  name: 'Ana Studio',
  details: '1 High St\nLondon',
  currency: 'GBP',
  taxLabel: 'VAT',
  taxRounding: 'document',
  paper: 'a4',
  payment: 'Sort code 00-00-00',
  terms: 'Payment within 30 days.',
};

describe('profile', () => {
  it('round-trips through the stored text', () => {
    expect(readProfile(writeProfile(me))).toEqual(me);
  });

  it('gives null for nothing stored or for text that is not a profile', () => {
    expect(readProfile(null)).toBeNull();
    expect(readProfile('not json')).toBeNull();
    expect(readProfile('[1,2]')).toBeNull();
    expect(readProfile('{"v":99}')).toBeNull();
  });

  it('drops fields of the wrong type or value and keeps the rest', () => {
    const stored = JSON.stringify({ v: 1, name: 'Ana', currency: 'XXX', paper: 'a3', taxRounding: 'line', terms: 5 });
    expect(readProfile(stored)).toEqual({ name: 'Ana', taxRounding: 'line' });
  });

  it('caps very long fields rather than trusting what is in storage', () => {
    const stored = JSON.stringify({ v: 1, details: 'x'.repeat(10_000) });
    expect(readProfile(stored)!.details!.length).toBe(2000);
  });
});
