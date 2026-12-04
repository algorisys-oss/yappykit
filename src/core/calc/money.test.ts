import { describe, it, expect } from 'vitest';
import { CURRENCIES, currencyForLocale, formatMoney } from './money';

describe('picking a currency', () => {
  it('guesses from the region in the browser language', () => {
    expect(currencyForLocale('en-IN')).toBe('INR');
    expect(currencyForLocale('en-GB')).toBe('GBP');
    expect(currencyForLocale('de-DE')).toBe('EUR');
    expect(currencyForLocale('ja-JP')).toBe('JPY');
  });

  it('falls back to US dollars when the region is missing or unknown', () => {
    expect(currencyForLocale('en')).toBe('USD');
    expect(currencyForLocale('xx-ZZ')).toBe('USD');
    expect(currencyForLocale('')).toBe('USD');
  });

  it('offers every currency it can guess', () => {
    const codes = CURRENCIES.map((c) => c.code);
    for (const l of ['en-IN', 'en-GB', 'de-DE', 'ja-JP', 'en-US']) expect(codes).toContain(currencyForLocale(l));
  });
});

describe('formatting money', () => {
  it('uses the currency symbol and its usual decimals', () => {
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50');
    expect(formatMoney(1234.5, 'JPY')).toBe('¥1,235');
    expect(formatMoney(-20, 'GBP')).toBe('-£20.00');
  });

  it('groups Indian rupees in lakhs and crores', () => {
    expect(formatMoney(1234567, 'INR')).toBe('₹12,34,567.00');
  });
});
