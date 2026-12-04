/**
 * Where a count stands against a target the visitor set: "250 to 300 words",
 * "at least 1,000", "under 280 characters".
 */
export interface Goal {
  min?: number;
  max?: number;
}

export type GoalStatus =
  | { state: 'none' }
  | { state: 'under'; short: number }
  /** spare is null when there is no ceiling to be under. */
  | { state: 'within'; spare: number | null }
  | { state: 'over'; over: number };

export function goalStatus(count: number, goal: Goal): GoalStatus {
  let { min, max } = goal;
  if (min === undefined && max === undefined) return { state: 'none' };
  // Typing the two numbers the wrong way round still means "between these".
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
  if (min !== undefined && count < min) return { state: 'under', short: min - count };
  if (max !== undefined && count > max) return { state: 'over', over: count - max };
  return { state: 'within', spare: max === undefined ? null : max - count };
}
