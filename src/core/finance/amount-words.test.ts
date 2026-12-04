import { describe, it, expect } from 'vitest';
import { amountInWords, wholeInWords, setCase, AMOUNT_CURRENCIES } from './amount-words';

const usd = (amount: string, extra = {}) => amountInWords(amount, { currency: 'USD', system: 'international', ...extra });
const inr = (amount: string, extra = {}) => amountInWords(amount, { currency: 'INR', system: 'indian', ...extra });

describe('whole numbers, international system', () => {
  it('writes zero, teens, tens and hundreds', () => {
    expect(wholeInWords('0', 'international')).toBe('zero');
    expect(wholeInWords('13', 'international')).toBe('thirteen');
    expect(wholeInWords('19', 'international')).toBe('nineteen');
    expect(wholeInWords('40', 'international')).toBe('forty');
    expect(wholeInWords('99', 'international')).toBe('ninety-nine');
    expect(wholeInWords('100', 'international')).toBe('one hundred');
    expect(wholeInWords('110', 'international')).toBe('one hundred ten');
  });
  it('groups by thousand, million and billion', () => {
    expect(wholeInWords('1000', 'international')).toBe('one thousand');
    expect(wholeInWords('100000', 'international')).toBe('one hundred thousand');
    expect(wholeInWords('1000000', 'international')).toBe('one million');
    expect(wholeInWords('10000000', 'international')).toBe('ten million');
    expect(wholeInWords('1234567', 'international')).toBe('one million two hundred thirty-four thousand five hundred sixty-seven');
    expect(wholeInWords('2000000000', 'international')).toBe('two billion');
  });
  it('adds "and" the British way when asked', () => {
    expect(wholeInWords('105', 'international', true)).toBe('one hundred and five');
    expect(wholeInWords('1005', 'international', true)).toBe('one thousand and five');
  });
});

describe('whole numbers, Indian system', () => {
  it('writes the same words below a lakh', () => {
    expect(wholeInWords('0', 'indian')).toBe('zero');
    expect(wholeInWords('15', 'indian')).toBe('fifteen');
    expect(wholeInWords('100', 'indian')).toBe('one hundred');
    expect(wholeInWords('99999', 'indian')).toBe('ninety-nine thousand nine hundred ninety-nine');
  });
  it('groups by lakh and crore', () => {
    expect(wholeInWords('100000', 'indian')).toBe('one lakh');
    expect(wholeInWords('1000000', 'indian')).toBe('ten lakh');
    expect(wholeInWords('10000000', 'indian')).toBe('one crore');
    expect(wholeInWords('12345678', 'indian')).toBe('one crore twenty-three lakh forty-five thousand six hundred seventy-eight');
    expect(wholeInWords('250000', 'indian')).toBe('two lakh fifty thousand');
  });
  it('counts crores in lakhs and thousands past a hundred crore', () => {
    expect(wholeInWords('1000000000', 'indian')).toBe('one hundred crore');
    expect(wholeInWords('10000000000', 'indian')).toBe('one thousand crore');
    expect(wholeInWords('1000000000000', 'indian')).toBe('one lakh crore');
  });
  it('adds "and" before a last part under a hundred when asked', () => {
    expect(wholeInWords('100005', 'indian', true)).toBe('one lakh and five');
    expect(wholeInWords('105', 'indian', true)).toBe('one hundred and five');
  });
});

describe('money amounts', () => {
  it('names the currency, singular and plural', () => {
    expect(usd('1').words).toBe('one dollar');
    expect(usd('2').words).toBe('two dollars');
    expect(usd('0').words).toBe('zero dollars');
    expect(usd('1,234.50').words).toBe('one thousand two hundred thirty-four dollars and fifty cents');
    expect(usd('1.01').words).toBe('one dollar and one cent');
    expect(usd('0.50').words).toBe('fifty cents');
  });
  it('writes the cheque line with the cents as a fraction of 100', () => {
    expect(usd('1,234.50').cheque).toBe('one thousand two hundred thirty-four and 50/100 dollars');
    expect(usd('7').cheque).toBe('seven and 00/100 dollars');
    expect(usd('0.5').cheque).toBe('zero and 50/100 dollars');
  });
  it('closes the "only" line, with rupees named first as Indian cheques do', () => {
    expect(usd('20').only).toBe('twenty dollars only');
    expect(inr('150000.75').only).toBe('rupees one lakh fifty thousand and seventy-five paise only');
    expect(inr('10000000').words).toBe('one crore rupees');
    expect(inr('1').only).toBe('rupee one only');
  });
  it('uses each currency’s own minor unit', () => {
    expect(amountInWords('2.01', { currency: 'GBP', system: 'international' }).words).toBe('two pounds and one penny');
    expect(amountInWords('2.10', { currency: 'GBP', system: 'international' }).words).toBe('two pounds and ten pence');
    expect(amountInWords('3.5', { currency: 'EUR', system: 'international' }).words).toBe('three euros and fifty cents');
    expect(amountInWords('1500', { currency: 'JPY', system: 'international' }).words).toBe('one thousand five hundred yen');
  });
  it('lets the Indian system write any currency, and the international one rupees', () => {
    expect(usd('150000', { system: 'indian' }).words).toBe('one lakh fifty thousand dollars');
    expect(inr('150000', { system: 'international' }).words).toBe('one hundred fifty thousand rupees');
  });
  it('refuses more decimals than the currency has, rather than rounding money quietly', () => {
    expect(() => usd('1.005')).toThrow(/2 decimal places/);
    expect(() => amountInWords('10.5', { currency: 'JPY', system: 'international' })).toThrow(/no minor unit/);
  });
  it('refuses negatives, non-numbers and amounts past the cap', () => {
    expect(() => usd('-5')).toThrow(/negative/);
    expect(() => usd('12abc')).toThrow(/not an amount/);
    expect(() => usd('')).toThrow(/Enter an amount/);
    expect(() => usd('10000000000000')).toThrow(/too large/);
    expect(usd('9999999999999').words).toMatch(/^nine trillion/);
  });
  it('offers the currencies it knows', () => {
    expect(AMOUNT_CURRENCIES.map((c) => c.code)).toContain('INR');
  });
});

describe('letter case', () => {
  it('writes sentence case, title case and capitals, hyphenated words included', () => {
    expect(setCase('one hundred twenty-one dollars', 'sentence')).toBe('One hundred twenty-one dollars');
    expect(setCase('one hundred twenty-one dollars and 50/100', 'title')).toBe('One Hundred Twenty-One Dollars And 50/100');
    expect(setCase('rupees one only', 'upper')).toBe('RUPEES ONE ONLY');
  });
});
