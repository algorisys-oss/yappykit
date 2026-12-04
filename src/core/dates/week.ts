/**
 * ISO 8601 weeks: the numbering of week planners, payroll and most of Europe.
 *
 * Weeks start on Monday, and week 1 is the week holding the year's first
 * Thursday (equally, the week holding 4 January). So a week belongs to the year
 * its Thursday is in, and the "week year" can differ from the calendar year for
 * up to three days at either end.
 *
 * iso-formats has an isoWeekDate too, but it goes through Date.UTC, which
 * reads the years 0 to 99 as 1900 to 1999. This works on calendar day numbers,
 * which are right for every year, and the tests pin the two to the same answer.
 */
import { dayNumber, fromDayNumber, weekday, type CivilDate } from './calendar';

export interface IsoWeek {
  weekYear: number;
  week: number;
  /** 1 is Monday, 7 is Sunday. */
  weekday: number;
}

export function isoWeek(d: CivilDate): IsoWeek {
  const day = ((weekday(d) + 6) % 7) + 1;
  // The Thursday of this week decides the week's year.
  const thursday = dayNumber(d) + 4 - day;
  const weekYear = fromDayNumber(thursday).year;
  const week = Math.floor((thursday - dayNumber({ year: weekYear, month: 1, day: 1 })) / 7) + 1;
  return { weekYear, week, weekday: day };
}

/** 53 when the year starts on a Thursday, or is a leap year starting on a Wednesday; 52 otherwise. */
export function weeksInYear(weekYear: number): number {
  // 28 December is always in the year's last week.
  return isoWeek({ year: weekYear, month: 12, day: 28 }).week;
}

export function dayOfYear(d: CivilDate): number {
  return dayNumber(d) - dayNumber({ year: d.year, month: 1, day: 1 }) + 1;
}

/** Monday to Sunday of the given week. */
export function weekDates(weekYear: number, week: number): CivilDate[] {
  if (!Number.isInteger(week) || week < 1) throw new Error('Weeks run from 1 to 52, or 53 in some years.');
  const max = weeksInYear(weekYear);
  if (week > max) throw new Error(`${weekYear} has ${max} ISO weeks, so week ${week} does not exist.`);
  const jan4 = { year: weekYear, month: 1, day: 4 };
  const monday = dayNumber(jan4) - ((weekday(jan4) + 6) % 7) + (week - 1) * 7;
  return Array.from({ length: 7 }, (_, i) => fromDayNumber(monday + i));
}

/** "2026-W49", "2026W49" or "2026-W49-3"; the day, if any, is ignored. */
export function parseIsoWeek(text: string): { weekYear: number; week: number } {
  const m = text.trim().match(/^(\d{4})-?W(\d{1,2})(?:-?[1-7])?$/i);
  if (!m) throw new Error(`"${text.trim()}" is not an ISO week. Write it like 2026-W49.`);
  return { weekYear: Number(m[1]), week: Number(m[2]) };
}
