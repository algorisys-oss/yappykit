/**
 * Lengths of time, as people type them and as standards write them.
 *
 * A duration here is a whole number of milliseconds: exact, and safe to add.
 * Weeks, days, hours, minutes and seconds all have fixed lengths in that sense
 * (a day is 24 hours of elapsed time), so they are accepted. Months and years
 * are refused, because "1 month" is 28 to 31 days depending on which month,
 * and a calculator that picks one silently is wrong for most inputs. The date
 * tools handle those against real calendar dates instead (calendar.ts).
 *
 * "1:30" is the one truly ambiguous form: a recipe means 1 minute 30, a
 * timesheet means 1 hour 30. The caller decides, and its page says which.
 */
import { exactDifference } from './relative';

export interface DurationOptions {
  /** How to read a clock form with two parts, "1:30": hours and minutes, or minutes and seconds. */
  twoPart?: 'hm' | 'ms';
  /** The unit of a bare number such as "25". */
  bare?: 'h' | 'm' | 's';
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const UNIT_MS = { w: 7 * DAY, d: DAY, h: HOUR, m: MINUTE, s: SECOND, ms: 1 } as const;
const BARE_MS = { h: HOUR, m: MINUTE, s: SECOND } as const;

const EXAMPLES = 'Type it like 1h 30m, 90 min, 2:20:00 or PT1H30M.';
const NO_FIXED_LENGTH = 'Months and years have no fixed length, so they cannot be added as a duration. Use days instead.';

const NUM = '(\\d+(?:\\.\\d+)?|\\.\\d+)';
const UNIT = new RegExp(
  `^${NUM}\\s*(milliseconds?|ms|weeks?|w|days?|d|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)(?![a-z])`,
  'i',
);
const ISO = new RegExp(`^P(?:${NUM}W)?(?:${NUM}D)?(?:T(?:${NUM}H)?(?:${NUM}M)?(?:${NUM}S)?)?$`, 'i');
const CLOCK = /^(\d+):(\d{1,2})(?::(\d{1,2}))?(?:\.(\d{1,3}))?$/;

function unitKey(word: string): keyof typeof UNIT_MS {
  const w = word.toLowerCase();
  if (w === 'ms' || w.startsWith('milli')) return 'ms';
  if (w.startsWith('mi') || w === 'm') return 'm';
  return w[0] as keyof typeof UNIT_MS;
}

function fromClock(m: RegExpMatchArray, twoPart: 'hm' | 'ms'): number {
  const [, a, b, c, frac] = m;
  const parts = c === undefined ? [Number(a), Number(b)] : [Number(a), Number(b), Number(c)];
  if (parts.slice(1).some((n) => n > 59)) throw new Error('Minutes and seconds after a colon run from 0 to 59.');
  const fraction = frac ? Number(`0.${frac}`) * SECOND : 0;
  if (parts.length === 3) return parts[0]! * HOUR + parts[1]! * MINUTE + parts[2]! * SECOND + fraction;
  if (twoPart === 'ms') return parts[0]! * MINUTE + parts[1]! * SECOND + fraction;
  if (frac) throw new Error(`Hours and minutes cannot have a decimal part. ${EXAMPLES}`);
  return parts[0]! * HOUR + parts[1]! * MINUTE;
}

/** A non-negative duration in whole milliseconds. Throws a message written for the person who typed it. */
export function parseDurationMs(text: string, opts: DurationOptions = {}): number {
  const s = text.trim();
  if (s === '') throw new Error(`Enter a duration. ${EXAMPLES}`);
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(Number(s) * BARE_MS[opts.bare ?? 'm']);

  const clock = s.match(CLOCK);
  if (clock) return Math.round(fromClock(clock, opts.twoPart ?? 'hm'));

  if (/^P/i.test(s)) {
    if (/^P[^T]*[YM]/i.test(s)) throw new Error(NO_FIXED_LENGTH);
    const iso = s.match(ISO);
    if (!iso || !/\d/.test(s)) throw new Error(`"${s}" is not an ISO 8601 duration. ${EXAMPLES}`);
    const [, w, d, h, m, sec] = iso.map((v) => Number(v ?? 0));
    return Math.round(w! * UNIT_MS.w + d! * DAY + h! * HOUR + m! * MINUTE + sec! * SECOND);
  }

  if (/\d\s*(months?|mo|years?|yrs?|y)\b/i.test(s)) throw new Error(NO_FIXED_LENGTH);
  let rest = s;
  let total = 0;
  let matched = false;
  while (rest) {
    rest = rest.replace(/^(\s|,|and\b)+/i, '');
    if (!rest) break;
    const m = rest.match(UNIT);
    if (!m) throw new Error(`"${s}" is not a duration this page can read. ${EXAMPLES}`);
    total += Number(m[1]) * UNIT_MS[unitKey(m[2]!)];
    matched = true;
    rest = rest.slice(m[0].length);
  }
  if (!matched) throw new Error(`"${s}" is not a duration this page can read. ${EXAMPLES}`);
  return Math.round(total);
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

/** "1:30:00", hours never rolled into days; milliseconds only when there are some. */
export function formatHms(ms: number): string {
  const sign = ms < 0 ? '-' : '';
  const abs = Math.abs(Math.round(ms));
  const h = Math.floor(abs / HOUR);
  const m = Math.floor((abs % HOUR) / MINUTE);
  const s = Math.floor((abs % MINUTE) / SECOND);
  const milli = abs % SECOND;
  return `${sign}${h}:${pad(m)}:${pad(s)}${milli ? `.${pad(milli, 3)}` : ''}`;
}

/**
 * ISO 8601 in hours, minutes and seconds: "PT26H", not "P1DT2H". A "D" in an
 * ISO duration means a calendar day, which a daylight saving change can make
 * 23 or 25 hours long, so hours are the form that always means the same span.
 * A negative duration gets a leading minus, the ISO 8601-2 extension most
 * libraries accept.
 */
export function toIsoDuration(ms: number): string {
  const sign = ms < 0 ? '-' : '';
  const abs = Math.abs(Math.round(ms));
  if (abs === 0) return 'PT0S';
  const h = Math.floor(abs / HOUR);
  const m = Math.floor((abs % HOUR) / MINUTE);
  const s = (abs % MINUTE) / SECOND;
  return `${sign}PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s ? `${s}S` : ''}`;
}

/** "1 day, 2 hours and 5 minutes", in whole seconds. */
export function durationInWords(ms: number): string {
  return exactDifference(Math.abs(ms), 0).text;
}

/** A pasted list is read on the main thread; this keeps the worst case far under a second. */
export const MAX_DURATION_CHARS = 100_000;

export interface DurationSum {
  totalMs: number;
  /** Lines that held a duration. */
  count: number;
}

/** One duration per line. A line starting with "-" is taken away, "+" or nothing is added. */
export function sumDurations(text: string, opts: DurationOptions = {}): DurationSum {
  if (text.length > MAX_DURATION_CHARS) {
    throw new Error(`The list is too long. Paste up to ${MAX_DURATION_CHARS.toLocaleString('en-US')} characters.`);
  }
  let totalMs = 0;
  let count = 0;
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const negative = line.startsWith('-');
    const body = line.replace(/^[+-]\s*/, '');
    try {
      const ms = parseDurationMs(body, opts);
      totalMs += negative ? -ms : ms;
      count++;
    } catch (err) {
      throw new Error(`Line ${i + 1}: ${(err as Error).message}`);
    }
  });
  return { totalMs, count };
}
