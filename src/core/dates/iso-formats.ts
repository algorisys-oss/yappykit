/**
 * One moment written every way standards and systems ask for it.
 *
 * The zone forms use the zone's offset AT THAT MOMENT, read from the browser's
 * zone database (core/worldclock/time), so a date in July and one in January
 * get different offsets in London without this file knowing why.
 */
import { offsetMinutes, wallTime } from '../worldclock/time';
import { isoInZone } from '../timestamp/timestamp';

const pad = (n: number, w = 2) => String(Math.abs(n)).padStart(w, '0');
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Midnight UTC on a calendar date, in ms. Date.UTC reads years 0 to 99 as
 * 1900 to 1999, so the year is set separately.
 */
function utc(y: number, m: number, d: number): number {
  const t = new Date(Date.UTC(2000, m - 1, d));
  t.setUTCFullYear(y, m - 1, d);
  return t.getTime();
}

/** Monday = 1 ... Sunday = 7, the ISO numbering. */
function isoWeekday(y: number, m: number, d: number): number {
  return ((new Date(utc(y, m, d)).getUTCDay() + 6) % 7) + 1;
}

/**
 * ISO 8601 week date, YYYY-Www-D. Week 1 is the week with the year's first
 * Thursday in it, so 1 January can belong to the previous year's week 52 or 53,
 * and 29 to 31 December to the next year's week 1.
 */
export function isoWeekDate(y: number, m: number, d: number): string {
  const day = isoWeekday(y, m, d);
  // The Thursday of this week decides the week's year.
  const thursday = new Date(utc(y, m, d + 4 - day));
  const weekYear = thursday.getUTCFullYear();
  const jan1 = utc(weekYear, 1, 1);
  const week = Math.floor((thursday.getTime() - jan1) / 86_400_000 / 7) + 1;
  return `${weekYear}-W${pad(week)}-${day}`;
}

/** ISO 8601 ordinal date, YYYY-DDD: the day of the year. */
export function ordinalDate(y: number, m: number, d: number): string {
  const n = (utc(y, m, d) - utc(y, 1, 1)) / 86_400_000 + 1;
  return `${y}-${pad(n, 3)}`;
}

function compactOffset(minutes: number): string {
  const abs = Math.abs(minutes);
  return `${minutes < 0 ? '-' : '+'}${pad(Math.floor(abs / 60))}${pad(abs % 60)}`;
}

export interface IsoFormats {
  extended: string;
  basic: string;
  utcExtended: string;
  utcBasic: string;
  dateOnly: string;
  weekDate: string;
  ordinal: string;
  rfc3339: string;
  rfc2822: string;
  http: string;
  unixSeconds: string;
  unixMs: string;
}

export function isoFormats(ms: number, zone: string): IsoFormats {
  const w = wallTime(zone, ms);
  const off = offsetMinutes(zone, ms);
  const local = new Date(ms + off * 60_000);
  const sec = local.getUTCSeconds();
  const milli = ((ms % 1000) + 1000) % 1000;
  const date = `${pad(w.year, 4)}-${pad(w.month)}-${pad(w.day)}`;
  const utc = new Date(ms).toISOString().replace('.000Z', 'Z');
  const utcBasic = new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z').replace(/[-:]/g, '');
  const rfc3339 = `${date}T${pad(w.hour)}:${pad(w.minute)}:${pad(sec)}${off === 0 ? 'Z' : isoInZone(ms, zone).slice(-6)}`;
  return {
    extended: isoInZone(ms, zone),
    basic: `${pad(w.year, 4)}${pad(w.month)}${pad(w.day)}T${pad(w.hour)}${pad(w.minute)}${pad(sec)}${milli ? `.${pad(milli, 3)}` : ''}${compactOffset(off)}`,
    utcExtended: utc,
    utcBasic,
    dateOnly: date,
    weekDate: isoWeekDate(w.year, w.month, w.day),
    ordinal: ordinalDate(w.year, w.month, w.day),
    rfc3339,
    rfc2822: `${DAYS[local.getUTCDay()]}, ${pad(w.day)} ${MONTHS[w.month - 1]} ${w.year} ${pad(w.hour)}:${pad(w.minute)}:${pad(sec)} ${compactOffset(off)}`,
    http: new Date(ms).toUTCString(),
    unixSeconds: String(Math.floor(ms / 1000)),
    unixMs: String(ms),
  };
}
