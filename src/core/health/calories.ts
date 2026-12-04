/**
 * Daily calories from the Mifflin-St Jeor equation (1990), the one most
 * dietitians reach for first:
 *
 *   BMR = 10 × kg + 6.25 × cm − 5 × age + 5     (men)
 *   BMR = 10 × kg + 6.25 × cm − 5 × age − 161   (women)
 *
 * times an activity factor for the day's total. An estimate for a typical
 * adult; individuals differ by a few hundred calories either way.
 */

export type Sex = 'male' | 'female';

export interface Body {
  sex: Sex;
  kg: number;
  cm: number;
  age: number;
}

export const ACTIVITY = [
  { id: 'sedentary', label: 'Little or no exercise', factor: 1.2 },
  { id: 'light', label: 'Light exercise, 1 to 3 days a week', factor: 1.375 },
  { id: 'moderate', label: 'Moderate exercise, 3 to 5 days a week', factor: 1.55 },
  { id: 'active', label: 'Hard exercise, 6 to 7 days a week', factor: 1.725 },
  { id: 'very', label: 'Very hard exercise or a physical job', factor: 1.9 },
] as const;

export type ActivityId = (typeof ACTIVITY)[number]['id'];

export function bmrMifflin(b: Body): number {
  return 10 * b.kg + 6.25 * b.cm - 5 * b.age + (b.sex === 'male' ? 5 : -161);
}

export interface Calories {
  bmr: number;
  maintain: number;
  mildLoss: number;
  loss: number;
  gain: number;
}

/**
 * Targets are the usual ±250 and ±500 a day (roughly 0.25 and 0.5 kg a week).
 * A loss target is never set below the resting figure.
 */
export function dailyCalories(b: Body, activity: ActivityId): Calories {
  const bmr = bmrMifflin(b);
  const factor = ACTIVITY.find((a) => a.id === activity)!.factor;
  const maintain = bmr * factor;
  return {
    bmr,
    maintain,
    mildLoss: Math.max(bmr, maintain - 250),
    loss: Math.max(bmr, maintain - 500),
    gain: maintain + 500,
  };
}
