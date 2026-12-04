/**
 * Unix timestamps and dates, read and written.
 *
 * Reading is strict on purpose. Date.parse accepts almost anything and reads a
 * date with no offset in the browser's own zone, which is how "2023-11-15"
 * quietly becomes the 14th for half the world. Here a date with no offset is
 * read in the zone the page shows, and anything else must be a number, ISO 8601
 * or an HTTP date, or it is refused with a message saying so.
 *
 * Zone arithmetic comes from the world clock (core/worldclock/time), which
 * reads every offset from the browser's own zone database.
 */
import { instantAt, offsetMinutes, wallTime } from '../worldclock/time';

export type Unit = 'auto' | 's' | 'ms';

export interface Reading {
  ms: number;
  /** How the input was read: seconds, milliseconds, or a date. */
  read: 's' | 'ms' | 'iso';
}

/** The largest instant a JavaScript Date can hold: 8.64e15 ms either side of 1970, the year 275,760. */
const MAX_MS = 8.64e15;

/** Seconds up to here, milliseconds above. 1e11 seconds is the year 5138; 1e11 milliseconds is March 1973. */
const SECONDS_BELOW = 1e11;
const MS_BELOW = 1e14;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function checkRange(ms: number): number {
  if (!Number.isFinite(ms) || Math.abs(ms) > MAX_MS) {
    throw new Error('That is beyond what a JavaScript date can hold, which stops at the year 275,760 either side of 1970.');
  }
  return ms;
}

const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

function checkDate(y: number, mo: number, d: number, h: number, mi: number, s: number): void {
  if (mo < 1 || mo > 12) throw new Error(`There is no month ${mo}. Months run from 01 to 12.`);
  const days = daysIn(y, mo);
  if (d < 1 || d > days) throw new Error(`${MONTH_NAMES[mo - 1]} ${y} has ${days} days, so day ${d} does not exist.`);
  if (h > 23) throw new Error(`There is no hour ${h}. Hours run from 00 to 23.`);
  if (mi > 59) throw new Error(`There is no minute ${mi}.`);
  if (s > 60) throw new Error(`There is no second ${s}.`);
}

const ISO =
  /^(-?\d{4,6})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,9}))?)?)?\s*(Z|[+-]\d{2}(?::?\d{2})?)?$/i;
const HTTP = /^(?:[A-Za-z]{3},?\s+)?(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?\s+(GMT|UTC|UT|Z|[+-]\d{4})$/;

function offsetFrom(text: string): number {
  if (/^(Z|GMT|UTC|UT)$/i.test(text)) return 0;
  const m = text.match(/^([+-])(\d{2}):?(\d{2})?$/)!;
  const minutes = Number(m[2]) * 60 + Number(m[3] ?? 0);
  return m[1] === '-' ? -minutes : minutes;
}

function fromWall(y: number, mo: number, d: number, h: number, mi: number, s: number, frac: number, offset: string | undefined, zone: string): number {
  checkDate(y, mo, d, h, mi, s);
  if (offset !== undefined) {
    // Not Date.UTC: it maps the years 0 to 99 onto 1900 to 1999.
    const date = new Date(0);
    date.setUTCFullYear(y, mo - 1, d);
    date.setUTCHours(h, mi, s, frac);
    return date.getTime() - offsetFrom(offset) * 60_000;
  }
  return instantAt(zone, { year: y, month: mo, day: d, hour: h, minute: mi }) + s * 1000 + frac;
}

/**
 * A Unix timestamp (seconds or milliseconds), an ISO 8601 date, or an HTTP
 * date. A date with no offset is a wall time in `zone`.
 */
export function readTimestamp(input: string, unit: Unit, zone: string): Reading {
  const s = input.trim();
  if (/^[+-]?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    let read: 's' | 'ms';
    if (unit === 'auto') {
      if (Math.abs(n) >= MS_BELOW) {
        throw new Error('This number is too long for seconds or milliseconds. It looks like microseconds or nanoseconds: remove the last 3 or 6 digits and it reads as milliseconds.');
      }
      read = Math.abs(n) < SECONDS_BELOW ? 's' : 'ms';
    } else read = unit;
    return { ms: checkRange(Math.round(read === 's' ? n * 1000 : n)), read };
  }

  const iso = s.match(ISO);
  if (iso) {
    const [, y, mo, d, h, mi, sec, frac, off] = iso;
    const ms = frac ? Math.round(Number(`0.${frac}`) * 1000) : 0;
    return {
      ms: checkRange(fromWall(Number(y), Number(mo), Number(d), Number(h ?? 0), Number(mi ?? 0), Number(sec ?? 0), ms, off, zone)),
      read: 'iso',
    };
  }

  const http = s.match(HTTP);
  if (http) {
    const [, d, mon, y, h, mi, sec, off] = http;
    const mo = MONTHS.findIndex((m) => m.toLowerCase() === mon!.toLowerCase()) + 1;
    if (mo === 0) throw new Error(`"${mon}" is not a month. HTTP dates use Jan, Feb, Mar and so on.`);
    return { ms: checkRange(fromWall(Number(y), mo, Number(d), Number(h), Number(mi), Number(sec ?? 0), 0, off, zone)), read: 'iso' };
  }

  throw new Error(
    'Type a Unix timestamp (like 1700000000), an ISO 8601 date (like 2023-11-14T22:13:20Z) or an HTTP date (like Tue, 14 Nov 2023 22:13:20 GMT).',
  );
}

export function unixSeconds(ms: number): string {
  return String(ms / 1000);
}

const pad = (n: number, w = 2) => String(Math.abs(n)).padStart(w, '0');

function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  return `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function formatYear(y: number): string {
  if (y >= 0 && y <= 9999) return pad(y, 4);
  return (y < 0 ? '-' : '+') + pad(y, 6);
}

/** ISO 8601 with the zone's offset at that instant, e.g. 2023-11-15T03:43:20+05:30. */
export function isoInZone(ms: number, zone: string): string {
  const w = wallTime(zone, ms);
  const sec = new Date(ms + offsetMinutes(zone, ms) * 60_000).getUTCSeconds();
  const milli = ((ms % 1000) + 1000) % 1000;
  return (
    `${formatYear(w.year)}-${pad(w.month)}-${pad(w.day)}T${pad(w.hour)}:${pad(w.minute)}:${pad(sec)}` +
    (milli ? `.${pad(milli, 3)}` : '') +
    formatOffset(offsetMinutes(zone, ms))
  );
}

/** A friendly long form in the zone: "Wednesday, 15 November 2023 at 03:43:20 GMT+5:30". */
export function longInZone(ms: number, zone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).format(ms);
}

const UNITS: [string, number][] = [
  ['year', 365.25 * 86_400_000],
  ['month', 30.44 * 86_400_000],
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000],
];

/** "3 days ago", "in 2 hours": the largest whole unit, rounded down. */
export function relativeTime(ms: number, now: number): string {
  const diff = ms - now;
  const abs = Math.abs(diff);
  for (const [name, size] of UNITS) {
    const count = Math.floor(abs / size);
    if (count >= 1) {
      const phrase = `${count} ${name}${count === 1 ? '' : 's'}`;
      return diff < 0 ? `${phrase} ago` : `in ${phrase}`;
    }
  }
  return 'now';
}
