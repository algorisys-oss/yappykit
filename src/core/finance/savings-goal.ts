/**
 * A savings target, two ways round: how long a monthly deposit takes to reach
 * it, or what deposit reaches it by a deadline. Interest is credited monthly
 * at the yearly rate / 12, and deposits arrive at the end of each month.
 */

export interface GoalInput {
  target: number;
  current: number;
  monthly: number;
  ratePct: number;
}

/** Longer than any savings plan a person makes; past it the answer is "never". */
const MAX_MONTHS = 1200;

export function monthsToGoal(input: GoalInput): { months: number; balance: number } {
  const i = input.ratePct / 1200;
  let balance = input.current;
  let months = 0;
  while (balance < input.target) {
    if (months >= MAX_MONTHS) throw new Error('At this deposit and rate, the goal is never reached within 100 years.');
    balance = balance * (1 + i) + input.monthly;
    months++;
  }
  return { months, balance };
}

/** The monthly deposit that reaches `target` in `months`, or 0 if the current savings already will. */
export function depositForGoal(input: { target: number; current: number; months: number; ratePct: number }): number {
  const i = input.ratePct / 1200;
  const n = input.months;
  const growth = (1 + i) ** n;
  const short = input.target - input.current * growth;
  if (short <= 0) return 0;
  return i === 0 ? short / n : (short * i) / (growth - 1);
}
