/**
 * Weekdays, weekend days and working days in a span of calendar dates.
 *
 * Weekends are counted by arithmetic, not by walking the span, so a span of
 * centuries costs the same as a week. Holidays are only ever the ones the
 * visitor pasted: public holidays differ by country, region and year, and a
 * built-in list would be wrong for most people who used it.
 */
import { dayNumber, fromDayNumber, parseDate, weekday, type CivilDate } from './calendar';

export interface CountOptions {
  /** Count the end date as a day of the span. "Days between" leaves it out; a leave request counts it. */
  includeEnd: boolean;
  /** Weekday numbers that are the weekend, 0 being Sunday. Saturday and Sunday unless given. */
  weekend?: readonly number[];
  holidays?: readonly CivilDate[];
}

export interface DayCount {
  days: number;
  weekdays: number;
  weekendDays: number;
  /** The pasted holidays that fell on a weekday inside the span, in date order. */
  holidaysOff: CivilDate[];
  working: number;
}

export function countDays(a: CivilDate, b: CivilDate, opts: CountOptions): DayCount {
  const weekend = opts.weekend ?? [0, 6];
  const [first, last] = dayNumber(a) <= dayNumber(b) ? [dayNumber(a), dayNumber(b)] : [dayNumber(b), dayNumber(a)];
  const days = last - first + (opts.includeEnd ? 1 : 0);
  const startDay = weekday(fromDayNumber(first));

  let weekendDays = 0;
  for (const w of new Set(weekend)) {
    weekendDays += Math.floor(days / 7) + ((w - startDay + 7) % 7 < days % 7 ? 1 : 0);
  }

  const off = new Set<number>();
  for (const h of opts.holidays ?? []) {
    const n = dayNumber(h);
    if (n >= first && n < first + days && !weekend.includes(weekday(h))) off.add(n);
  }
  const holidaysOff = [...off].sort((x, y) => x - y).map(fromDayNumber);

  return { days, weekdays: days - weekendDays, weekendDays, holidaysOff, working: days - weekendDays - holidaysOff.length };
}

/** A pasted list is read on the main thread; this keeps the worst case far under a second. */
export const MAX_HOLIDAY_CHARS = 100_000;

export interface HolidayList {
  dates: CivilDate[];
  /** Entries that are not a YYYY-MM-DD date, as typed. */
  rejected: string[];
}

/**
 * One date per line or per comma, each YYYY-MM-DD with anything after it taken
 * as a name. Other orders such as 25/12/2026 are refused rather than guessed,
 * because 04/05 is April in one country and May in the next.
 */
export function parseHolidays(text: string): HolidayList {
  if (text.length > MAX_HOLIDAY_CHARS) {
    throw new Error(`The holiday list is too long. Paste up to ${MAX_HOLIDAY_CHARS.toLocaleString('en-US')} characters.`);
  }
  const dates: CivilDate[] = [];
  const rejected: string[] = [];
  for (const raw of text.split(/[\n,]/)) {
    const entry = raw.trim();
    if (!entry) continue;
    const m = entry.match(/^(\d{4}-\d{2}-\d{2})(?:\s|$)/);
    try {
      if (!m) throw new Error();
      dates.push(parseDate(m[1]!, 'holiday'));
    } catch {
      rejected.push(entry);
    }
  }
  return { dates, rejected };
}
