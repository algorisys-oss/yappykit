import { describe, it, expect } from 'vitest';
import { calculate, MAX_EXPRESSION_CHARS } from './calculator';

describe('the scientific calculator', () => {
  it('evaluates and formats with the core parser', () => {
    expect(calculate('2 + 3 × 4', 'rad')).toEqual({ value: 14, text: '14' });
    expect(calculate('0.1 + 0.2', 'rad').text).toBe('0.3');
    expect(calculate('sin(30)', 'deg').text).toBe('0.5');
  });

  it('reads a lowercase x between numbers as times', () => {
    expect(calculate('3x4', 'rad').text).toBe('12');
    expect(calculate('3 x 4', 'rad').text).toBe('12');
    expect(calculate('exp(1)', 'rad').text).toBe('2.71828182846');
  });

  it('refuses an input past the cap with an honest message', () => {
    expect(() => calculate('1+'.repeat(MAX_EXPRESSION_CHARS) + '1', 'rad')).toThrow('too long');
  });

  it('passes on the parser errors', () => {
    expect(() => calculate('2 +', 'rad')).toThrow('ends too early');
  });
});
