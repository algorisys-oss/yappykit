import { describe, it, expect } from 'vitest';
import { bmrMifflin, dailyCalories, ACTIVITY } from './calories';

describe('Mifflin-St Jeor', () => {
  it('works out resting energy for a man and a woman', () => {
    // 10 × 80 + 6.25 × 180 − 5 × 30 + 5 = 1,780
    expect(bmrMifflin({ sex: 'male', kg: 80, cm: 180, age: 30 })).toBe(1780);
    // 10 × 60 + 6.25 × 165 − 5 × 40 − 161 = 1,270.25
    expect(bmrMifflin({ sex: 'female', kg: 60, cm: 165, age: 40 })).toBeCloseTo(1270.25, 10);
  });

  it('multiplies by activity and offers lose and gain targets', () => {
    const r = dailyCalories({ sex: 'male', kg: 80, cm: 180, age: 30 }, 'moderate');
    expect(r.bmr).toBe(1780);
    expect(r.maintain).toBeCloseTo(1780 * 1.55, 10);
    expect(r.mildLoss).toBeCloseTo(1780 * 1.55 - 250, 10);
    expect(r.loss).toBeCloseTo(1780 * 1.55 - 500, 10);
    expect(r.gain).toBeCloseTo(1780 * 1.55 + 500, 10);
  });

  it('never suggests a loss target below the resting figure', () => {
    const r = dailyCalories({ sex: 'female', kg: 45, cm: 150, age: 70 }, 'sedentary');
    expect(r.loss).toBeGreaterThanOrEqual(r.bmr);
  });

  it('lists the activity levels with their multipliers', () => {
    expect(ACTIVITY.map((a) => a.factor)).toEqual([1.2, 1.375, 1.55, 1.725, 1.9]);
  });
});
