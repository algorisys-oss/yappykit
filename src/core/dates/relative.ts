/**
 * "3 days ago" and "in 2 hours", and the exact gap behind them.
 *
 * The count is the largest whole unit, rounded DOWN, as the timestamp converter
 * does (core/timestamp): 47 hours is "1 day ago", never "2 days ago". Months and
 * years have no fixed length, so they are counted by their average lengths
 * (30.44 and 365.25 days); the exact difference below is what to trust when a
 * day matters. Wording comes from Intl.RelativeTimeFormat.
 */

export type RelativeUnit = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second';

const DAY = 86_400_000;
const UNITS: [RelativeUnit, number][] = [
  ['year', 365.25 * DAY],
  ['month', 30.44 * DAY],
  ['day', DAY],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000],
];

export interface Relative {
  /** Signed: negative is in the past. */
  value: number;
  unit: RelativeUnit;
  /** "1 day ago". */
  numeric: string;
  /** "yesterday", where English has a word for it. */
  natural: string;
}

const always = new Intl.RelativeTimeFormat('en', { numeric: 'always' });
const auto = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function relativeFrom(ms: number, now: number): Relative {
  const diff = ms - now;
  const abs = Math.abs(diff);
  let value = 0;
  let unit: RelativeUnit = 'second';
  for (const [name, size] of UNITS) {
    const count = Math.floor(abs / size);
    if (count >= 1) {
      value = diff < 0 ? -count : count;
      unit = name;
      break;
    }
  }
  return { value, unit, numeric: always.format(value, unit), natural: auto.format(value, unit) };
}

export interface Difference {
  future: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** "2 days, 3 hours and 5 seconds". */
  text: string;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** A list in plain English: "a", "a and b", "a, b and c". */
export function joinWords(parts: readonly string[]): string {
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
}

/** Whole seconds between two instants, broken into days, hours, minutes and seconds. */
export function exactDifference(ms: number, now: number): Difference {
  const total = Math.floor(Math.abs(ms - now) / 1000);
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts = [
    days && plural(days, 'day'),
    hours && plural(hours, 'hour'),
    minutes && plural(minutes, 'minute'),
    seconds && plural(seconds, 'second'),
  ].filter((p): p is string => !!p);
  return { future: ms > now, days, hours, minutes, seconds, text: parts.length ? joinWords(parts) : '0 seconds' };
}
