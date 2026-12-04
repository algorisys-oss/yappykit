import { describe, it, expect } from 'vitest';
import { evaluate, formatResult, ExpressionError } from './expression';

const ev = (s: string, angle: 'deg' | 'rad' = 'rad') => evaluate(s, { angle });

describe('arithmetic and precedence', () => {
  it('does the four operations with the usual precedence', () => {
    expect(ev('1 + 2 * 3')).toBe(7);
    expect(ev('(1 + 2) * 3')).toBe(9);
    expect(ev('10 - 4 - 3')).toBe(3);
    expect(ev('8 / 4 / 2')).toBe(1);
    expect(ev('2 * 3 + 4 * 5')).toBe(26);
  });

  it('raises to a power from right to left, tighter than unary minus', () => {
    expect(ev('2 ^ 3 ^ 2')).toBe(512);
    expect(ev('-2 ^ 2')).toBe(-4);
    expect(ev('(-2) ^ 2')).toBe(4);
    expect(ev('2 ^ -1')).toBe(0.5);
    expect(ev('2 * 3 ^ 2')).toBe(18);
  });

  it('reads unary signs, decimals and exponents in numbers', () => {
    expect(ev('--3')).toBe(3);
    expect(ev('-(4 - 6)')).toBe(2);
    expect(ev('.5 + 1.25')).toBe(1.75);
    expect(ev('1.5e3')).toBe(1500);
    expect(ev('2E-2')).toBe(0.02);
  });

  it('treats % after a number as percent and mod as the remainder', () => {
    expect(ev('50%')).toBe(0.5);
    expect(ev('200 * 15%')).toBe(30);
    expect(ev('17 mod 5')).toBe(2);
    expect(ev('-7 mod 3')).toBe(-1);
  });

  it('takes factorials of whole numbers', () => {
    expect(ev('5!')).toBe(120);
    expect(ev('0!')).toBe(1);
    expect(ev('3!^2')).toBe(36);
    expect(ev('-3!')).toBe(-6);
  });

  it('multiplies implicitly before a name or a bracket', () => {
    expect(ev('2pi')).toBeCloseTo(2 * Math.PI, 12);
    expect(ev('2(3 + 1)')).toBe(8);
    expect(ev('(1 + 2)(3 + 4)')).toBe(21);
    expect(ev('3sqrt(16)')).toBe(12);
  });
});

describe('functions and constants', () => {
  it('knows pi, e and the listed functions', () => {
    expect(ev('pi')).toBe(Math.PI);
    expect(ev('e')).toBe(Math.E);
    expect(ev('sqrt(81)')).toBe(9);
    expect(ev('cbrt(-27)')).toBe(-3);
    expect(ev('ln(e)')).toBe(1);
    expect(ev('log(1000)')).toBeCloseTo(3, 12);
    expect(ev('log2(8)')).toBe(3);
    expect(ev('abs(-4.5)')).toBe(4.5);
    expect(ev('round(2.5) + floor(2.7) + ceil(2.1)')).toBe(8);
    expect(ev('exp(0)')).toBe(1);
  });

  it('works in radians or degrees', () => {
    expect(ev('sin(pi / 2)')).toBe(1);
    expect(ev('sin(30)', 'deg')).toBeCloseTo(0.5, 12);
    expect(ev('cos(60)', 'deg')).toBeCloseTo(0.5, 12);
    expect(ev('tan(45)', 'deg')).toBeCloseTo(1, 12);
    expect(ev('asin(1)', 'deg')).toBeCloseTo(90, 10);
    expect(ev('atan(1)', 'rad')).toBeCloseTo(Math.PI / 4, 12);
  });

  it('gives exact zeros for degree angles on the axes', () => {
    expect(ev('sin(180)', 'deg')).toBe(0);
    expect(ev('cos(90)', 'deg')).toBe(0);
    expect(ev('sin(360)', 'deg')).toBe(0);
  });

  it('is case blind and ignores spaces', () => {
    expect(ev('  SQRT( 4 )+ PI - pi ')).toBe(2);
  });
});

describe('errors say what and where', () => {
  const fails = (s: string, msg: RegExp, angle: 'deg' | 'rad' = 'rad') => {
    expect(() => ev(s, angle)).toThrow(ExpressionError);
    expect(() => ev(s, angle)).toThrow(msg);
  };

  it('points at the character it could not read', () => {
    fails('2 + $', /"\$" at position 5/);
    fails('2 + foo(3)', /Unknown name "foo" at position 5/);
  });

  it('spots missing and extra brackets', () => {
    fails('(1 + 2', /Missing a closing bracket/);
    fails('1 + 2)', /Unexpected "\)" at position 6/);
    fails('sqrt 4', /needs brackets/);
  });

  it('spots a missing number', () => {
    fails('', /Type a calculation/);
    fails('2 +', /ends too early/);
    fails('* 3', /Unexpected "\*" at position 1/);
    fails('2 3', /Unexpected "3" at position 3/);
  });

  it('refuses results that are not real numbers', () => {
    fails('1 / 0', /Division by zero/);
    fails('sqrt(-1)', /not a real number/);
    fails('ln(0)', /not a real number|too large/);
    fails('2.5!', /whole numbers/);
    fails('171!', /too large/);
    fails('5 mod 0', /Division by zero/);
  });
});

describe('showing the answer', () => {
  it('hides floating-point noise', () => {
    expect(formatResult(0.1 + 0.2)).toBe('0.3');
    expect(formatResult(1 / 3)).toBe('0.333333333333');
    expect(formatResult(-12)).toBe('-12');
  });

  it('switches to scientific notation for huge and tiny numbers', () => {
    expect(formatResult(6.02214076e23)).toBe('6.02214076e+23');
    expect(formatResult(1.5e-9)).toBe('1.5e-9');
  });
});
