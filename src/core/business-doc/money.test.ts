import { describe, it, expect } from 'vitest';
import { formatMinor, minorDigits, parseAmount, parsePercent, parseQuantity, printableMoney } from './money';

describe('minorDigits', () => {
  it('knows how many decimals a currency uses', () => {
    expect(minorDigits('USD')).toBe(2);
    expect(minorDigits('INR')).toBe(2);
    expect(minorDigits('JPY')).toBe(0);
    expect(minorDigits('KRW')).toBe(0);
  });
});

describe('parseAmount', () => {
  it('reads a price into exact minor units', () => {
    expect(parseAmount('19.99', 'USD', 'Unit price')).toBe(1999);
    expect(parseAmount('1,250', 'USD', 'Unit price')).toBe(125000);
    expect(parseAmount('0.1', 'USD', 'Unit price')).toBe(10);
    expect(parseAmount('500', 'JPY', 'Unit price')).toBe(500);
  });

  it('refuses more decimals than the currency has, naming the field', () => {
    expect(() => parseAmount('19.999', 'USD', 'Item 2 unit price')).toThrow(/Item 2 unit price.*2 decimals/);
    expect(() => parseAmount('10.5', 'JPY', 'Unit price')).toThrow(/no decimals/);
  });

  it('refuses text, negatives and blanks', () => {
    expect(() => parseAmount('abc', 'USD', 'Unit price')).toThrow(/not an amount/);
    expect(() => parseAmount('-5', 'USD', 'Unit price')).toThrow(/not an amount/);
    expect(() => parseAmount(' ', 'USD', 'Unit price')).toThrow(/Enter/);
  });

  it('refuses amounts too large to add up exactly', () => {
    expect(() => parseAmount('1000000000000', 'USD', 'Unit price')).toThrow(/too large/);
  });
});

describe('parseQuantity', () => {
  it('reads up to three decimals as thousandths', () => {
    expect(parseQuantity('1', 'Quantity')).toBe(1000);
    expect(parseQuantity('1.5', 'Quantity')).toBe(1500);
    expect(parseQuantity('0.125', 'Quantity')).toBe(125);
  });

  it('refuses a fourth decimal and zero', () => {
    expect(() => parseQuantity('1.2345', 'Quantity')).toThrow(/3 decimals/);
    expect(() => parseQuantity('0', 'Quantity')).toThrow(/more than 0/);
  });
});

describe('parsePercent', () => {
  it('reads a rate in thousandths of a percent, blank meaning zero', () => {
    expect(parsePercent('20', 'Tax rate')).toBe(20000);
    expect(parsePercent('8.875', 'Tax rate')).toBe(8875);
    expect(parsePercent('', 'Tax rate')).toBe(0);
    expect(parsePercent('12.5%', 'Discount')).toBe(12500);
  });

  it('refuses more than 100 percent', () => {
    expect(() => parsePercent('101', 'Discount')).toThrow(/at most 100/);
  });
});

describe('formatMinor', () => {
  it('formats minor units in the currency home style', () => {
    expect(formatMinor(123456, 'USD')).toBe('$1,234.56');
    expect(formatMinor(123456, 'INR')).toBe('₹1,234.56');
    expect(formatMinor(1234, 'JPY')).toBe('¥1,234');
  });

  it('puts a minus on negative amounts', () => {
    expect(formatMinor(-500, 'USD')).toBe('-$5.00');
  });
});

describe('printableMoney', () => {
  it('keeps a symbol the PDF fonts can draw', () => {
    expect(printableMoney(123456, 'USD')).toEqual({ text: '$1,234.56', asCode: false });
    expect(printableMoney(123456, 'GBP')).toEqual({ text: '£1,234.56', asCode: false });
    expect(printableMoney(123456, 'EUR')).toEqual({ text: '€1,234.56', asCode: false });
  });

  it('falls back to the ISO code when the symbol cannot be drawn', () => {
    expect(printableMoney(123456, 'INR')).toEqual({ text: 'INR 1,234.56', asCode: true });
    expect(printableMoney(1234, 'KRW')).toEqual({ text: 'KRW 1,234', asCode: true });
  });

  it('turns the narrow spaces some locales use into plain ones', () => {
    expect(printableMoney(123456, 'SEK').text).toBe('1 234,56 kr');
  });
});
