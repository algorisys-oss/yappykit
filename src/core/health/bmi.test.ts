import { describe, it, expect } from 'vitest';
import { bmi, bmiCategory, healthyRange, imperialToMetric } from './bmi';

describe('BMI', () => {
  it('is weight in kg over height in metres squared', () => {
    expect(bmi(70, 175)).toBeCloseTo(22.857, 3);
  });

  it('names the WHO adult category', () => {
    expect(bmiCategory(17)).toBe('Underweight');
    expect(bmiCategory(18.5)).toBe('Healthy weight');
    expect(bmiCategory(24.9)).toBe('Healthy weight');
    expect(bmiCategory(25)).toBe('Overweight');
    expect(bmiCategory(30)).toBe('Obesity');
  });

  it('gives the weight range that is 18.5 to 24.9 for the height', () => {
    const r = healthyRange(175);
    expect(r.minKg).toBeCloseTo(56.656, 2);
    expect(r.maxKg).toBeCloseTo(76.256, 2);
  });

  it('converts feet, inches and pounds', () => {
    const m = imperialToMetric(5, 9, 154);
    expect(m.cm).toBeCloseTo(175.26, 2);
    expect(m.kg).toBeCloseTo(69.853, 2);
  });

  it('refuses a height of zero', () => {
    expect(() => bmi(70, 0)).toThrow();
  });
});
