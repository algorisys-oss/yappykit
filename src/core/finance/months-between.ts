/**
 * Whole months between today and a goal date, for a savings plan that pays in
 * once a month. A month counts only when its day comes round, so 4 December to
 * 3 December next year is 11 deposits, not 12. Months have no fixed length:
 * from the 31st, the last day of a shorter month completes the month, the way
 * a bank's monthly standing order falls on the 28th in February.
 */

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

interface Ymd {
  y: number;
  m: number;
  d: number;
}

function daysIn(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function parse(iso: string): Ymd {
  const match = ISO_DATE.exec(iso.trim());
  const [y, m, d] = match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [0, 0, 0];
  if (!match || m < 1 || m > 12 || d < 1 || d > daysIn(y, m)) throw new Error('Pick a real goal date.');
  return { y, m, d };
}

function compare(a: Ymd, b: Ymd): number {
  return a.y - b.y || a.m - b.m || a.d - b.d;
}

function addMonths(from: Ymd, k: number): Ymd {
  const total = from.y * 12 + (from.m - 1) + k;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  return { y, m, d: Math.min(from.d, daysIn(y, m)) };
}

/** Complete months from `fromIso` to `toIso` (YYYY-MM-DD); negative when the goal date has passed. */
export function wholeMonthsBetween(fromIso: string, toIso: string): number {
  const from = parse(fromIso);
  const to = parse(toIso);
  let k = (to.y - from.y) * 12 + (to.m - from.m);
  if (compare(addMonths(from, k), to) > 0) k--;
  return k;
}

/** 46 as "3 years 10 months". */
export function formatMonths(n: number): string {
  const years = Math.floor(n / 12);
  const months = n % 12;
  const part = (v: number, unit: string) => `${v} ${unit}${v === 1 ? '' : 's'}`;
  if (years === 0) return part(months, 'month');
  return months === 0 ? part(years, 'year') : `${part(years, 'year')} ${part(months, 'month')}`;
}
