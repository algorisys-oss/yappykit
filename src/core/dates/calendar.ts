/**
 * Calendar dates with no time of day and no zone: the date tools' common ground.
 *
 * A date here is three numbers, and every sum runs on a day number (days since
 * 1 January 1970) worked out in UTC. That is what keeps daylight saving out of
 * it: a local midnight-to-midnight span can be 23 or 25 hours long, so counting
 * days by dividing milliseconds gives an off-by-one twice a year.
 *
 * MONTH ENDS. Adding a month to 31 January has no true answer, because there is
 * no 31 February. This module pins to the last day of the shorter month (28 or
 * 29 February), as spreadsheets and most date libraries do, and reports that it
 * did. calendarDiff and age use the same rule, so adding a difference back to
 * its start always lands on its end.
 */
import { joinWords } from './relative';

export interface CivilDate {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

const DAY_MS = 86_400_000;
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function daysInMonth(year: number, month: number): number {
  return new Date(utcMs(year, month + 1, 0)).getUTCDate();
}

/** Date.UTC maps the years 0 to 99 onto 1900 to 1999; setUTCFullYear does not. */
function utcMs(year: number, month: number, day: number): number {
  const t = new Date(0);
  t.setUTCFullYear(year, month - 1, day);
  return t.getTime();
}

/** Reads the YYYY-MM-DD a date input gives. `label` names the field in the error. */
export function parseDate(text: string, label: string): CivilDate {
  const s = text.trim();
  if (s === '') throw new Error(`Pick a ${label}.`);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error(`"${s}" is not a date. Write the ${label} as YYYY-MM-DD, for example 2026-12-04.`);
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (month < 1 || month > 12) throw new Error(`There is no month ${month}. Check the ${label}.`);
  const days = daysInMonth(year, month);
  if (day < 1 || day > days) throw new Error(`${MONTH_NAMES[month - 1]} ${year} has ${days} days, so day ${day} does not exist.`);
  return { year, month, day };
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export function formatDate(d: CivilDate): string {
  return `${pad(d.year, 4)}-${pad(d.month)}-${pad(d.day)}`;
}

/** The calendar day a Date shows on this device's clock. */
export function civilFromLocal(t: Date): CivilDate {
  return { year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate() };
}

export function dayNumber(d: CivilDate): number {
  return Math.round(utcMs(d.year, d.month, d.day) / DAY_MS);
}

export function fromDayNumber(n: number): CivilDate {
  const t = new Date(n * DAY_MS);
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}

/** 0 is Sunday, as Date counts. */
export function weekday(d: CivilDate): number {
  return (((dayNumber(d) + 4) % 7) + 7) % 7;
}

/** "Friday, 4 December 2026". */
export function longDate(d: CivilDate): string {
  return `${WEEKDAY_NAMES[weekday(d)]}, ${d.day} ${MONTH_NAMES[d.month - 1]} ${d.year}`;
}

/** Signed: positive when `b` is later. */
export function daysBetween(a: CivilDate, b: CivilDate): number {
  return dayNumber(b) - dayNumber(a);
}

export interface Shifted {
  date: CivilDate;
  /** True when the day was pulled back to a shorter month's last day. */
  clamped: boolean;
}

export function addMonths(d: CivilDate, months: number): Shifted {
  const index = d.year * 12 + (d.month - 1) + months;
  const year = Math.floor(index / 12);
  const month = index - year * 12 + 1;
  const last = daysInMonth(year, month);
  return { date: { year, month, day: Math.min(d.day, last) }, clamped: d.day > last };
}

export interface DateShift {
  years?: number;
  months?: number;
  weeks?: number;
  days?: number;
}

/**
 * Years and months first, then weeks and days. The order matters at month ends:
 * 31 January plus one month and one day is 1 March, but plus one day and then
 * one month is 28 February. Months first is how people say it and how
 * spreadsheets do it.
 */
export function shiftDate(d: CivilDate, by: DateShift): Shifted {
  const { date, clamped } = addMonths(d, (by.years ?? 0) * 12 + (by.months ?? 0));
  return { date: fromDayNumber(dayNumber(date) + (by.weeks ?? 0) * 7 + (by.days ?? 0)), clamped };
}

export interface CalendarDiff {
  years: number;
  months: number;
  days: number;
  /** The end is before the start; the parts are the size of the gap. */
  negative: boolean;
}

/** The largest whole number of months that fits, by addMonths' rule, then the days left over. */
export function calendarDiff(a: CivilDate, b: CivilDate): CalendarDiff {
  const negative = dayNumber(b) < dayNumber(a);
  const [from, to] = negative ? [b, a] : [a, b];
  let months = (to.year - from.year) * 12 + (to.month - from.month);
  if (dayNumber(addMonths(from, months).date) > dayNumber(to)) months--;
  const days = daysBetween(addMonths(from, months).date, to);
  return { years: Math.floor(months / 12), months: months % 12, days, negative };
}

export const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

/** "2 years, 1 month and 3 days", leaving out the parts that are zero. */
export function spanText(d: { years: number; months: number; days: number }): string {
  const parts = [d.years && plural(d.years, 'year'), d.months && plural(d.months, 'month'), d.days && plural(d.days, 'day')];
  const named = parts.filter((p): p is string => !!p);
  return named.length ? joinWords(named) : '0 days';
}

export interface Age {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  nextBirthday: CivilDate;
  /** 0 when `on` is the birthday. */
  daysToNext: number;
  /** The age reached on nextBirthday. */
  turning: number;
}

/** A 29 February birthday falls on 28 February in common years, by addMonths' rule. */
export function age(birth: CivilDate, on: CivilDate): Age {
  if (dayNumber(birth) > dayNumber(on)) throw new Error('The birth date is after the date you are counting to.');
  const diff = calendarDiff(birth, on);
  const thisYear = addMonths(birth, diff.years * 12).date;
  const isToday = dayNumber(thisYear) === dayNumber(on);
  const turning = isToday ? diff.years : diff.years + 1;
  const nextBirthday = isToday ? thisYear : addMonths(birth, turning * 12).date;
  return {
    years: diff.years,
    months: diff.months,
    days: diff.days,
    totalDays: daysBetween(birth, on),
    nextBirthday,
    daysToNext: daysBetween(on, nextBirthday),
    turning,
  };
}
