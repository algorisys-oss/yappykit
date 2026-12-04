/**
 * Body mass index for adults: weight in kilograms over height in metres
 * squared, with the WHO adult cut-offs. It is a screening number for adults
 * only; children are read against age-and-sex percentiles instead.
 */

export function bmi(kg: number, cm: number): number {
  if (!(cm > 0)) throw new Error('Height must be above zero.');
  const m = cm / 100;
  return kg / (m * m);
}

export type BmiCategory = 'Underweight' | 'Healthy weight' | 'Overweight' | 'Obesity';

/** WHO adult bands. Compared on the value rounded to one decimal, as charts print it. */
export function bmiCategory(value: number): BmiCategory {
  const v = Math.round(value * 10) / 10;
  if (v < 18.5) return 'Underweight';
  if (v < 25) return 'Healthy weight';
  if (v < 30) return 'Overweight';
  return 'Obesity';
}

/** The weights that give a BMI of 18.5 to 24.9 at this height. */
export function healthyRange(cm: number): { minKg: number; maxKg: number } {
  const m2 = (cm / 100) ** 2;
  return { minKg: 18.5 * m2, maxKg: 24.9 * m2 };
}

export function imperialToMetric(feet: number, inches: number, pounds: number): { cm: number; kg: number } {
  return { cm: (feet * 12 + inches) * 2.54, kg: pounds * 0.45359237 };
}

export const KG_PER_LB = 0.45359237;
