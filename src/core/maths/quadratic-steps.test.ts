import { describe, it, expect } from 'vitest';
import { solveQuadratic } from './quadratic';
import { formatEquation, quadraticWorking, rootsLine } from './quadratic-steps';

describe('writing the equation', () => {
  it('drops ones and zeros and uses a real minus sign', () => {
    expect(formatEquation(1, -5, 6)).toBe('x² − 5x + 6 = 0');
    expect(formatEquation(-2, 0, 1.5)).toBe('−2x² + 1.5 = 0');
    expect(formatEquation(0, 1, 0)).toBe('x = 0');
  });
});

describe('the working for ax² + bx + c = 0', () => {
  it('shows the discriminant and both rational roots', () => {
    expect(quadraticWorking(1, -5, 6)).toEqual([
      'a = 1, b = −5, c = 6',
      'D = b² − 4ac = (−5)² − 4 × 1 × 6 = 25 − 24 = 1',
      'D > 0, so there are two real roots.',
      'x = (−b ± √D) / 2a = (5 ± √1) / 2',
      'x = (5 + 1) / 2 = 3 or x = (5 − 1) / 2 = 2',
    ]);
  });

  it('shows one repeated root', () => {
    expect(quadraticWorking(1, 2, 1).slice(2)).toEqual([
      'D = 0, so there is one repeated root.',
      'x = −b / 2a = −2 / 2 = −1',
    ]);
  });

  it('shows complex roots with i', () => {
    expect(quadraticWorking(1, 2, 5).slice(1)).toEqual([
      'D = b² − 4ac = 2² − 4 × 1 × 5 = 4 − 20 = −16',
      'D < 0, so there are two complex roots.',
      'x = (−b ± √D) / 2a = (−2 ± √−16) / 2 = (−2 ± 4i) / 2',
      'x = −1 + 2i or x = −1 − 2i',
    ]);
  });

  it('rounds irrational roots to 6 decimal places', () => {
    expect(quadraticWorking(1, 0, -2).slice(1)).toEqual([
      'D = b² − 4ac = 0² − 4 × 1 × (−2) = 0 − (−8) = 8',
      'D > 0, so there are two real roots.',
      'x = (−b ± √D) / 2a = (0 ± √8) / 2',
      'x = (0 + 2.828427) / 2 = 1.414214 or x = (0 − 2.828427) / 2 = −1.414214',
    ]);
  });

  it('solves a straight line when a is 0', () => {
    expect(quadraticWorking(0, 2, -6)).toEqual([
      'a = 0, so this is a straight line, not a parabola: bx + c = 0.',
      'x = −c / b = 6 / 2 = 3',
    ]);
  });
});

describe('the roots on one line', () => {
  it('lists real, repeated, complex and linear roots', () => {
    expect(rootsLine(solveQuadratic(2, -3, -2))).toBe('x = 2 or x = −0.5');
    expect(rootsLine(solveQuadratic(1, 2, 1))).toBe('x = −1 (twice)');
    expect(rootsLine(solveQuadratic(1, 0, 4))).toBe('x = 2i or x = −2i');
    expect(rootsLine(solveQuadratic(0, 2, -6))).toBe('x = 3');
  });
});
