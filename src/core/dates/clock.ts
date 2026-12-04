/**
 * Times of day on a plain 24-hour clock, as milliseconds since midnight.
 *
 * There is no date and no zone here on purpose. "9:30 plus 16 hours" is clock
 * arithmetic, and the honest answer is "1:30, the next day". On a day when the
 * clocks change, the real elapsed time differs by an hour, and only a tool that
 * knows the date and the zone can say so; the time calculator's copy says this.
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const CLOCK = /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?$/i;

export function parseClock(text: string): number {
  const s = text.trim();
  if (s === '') throw new Error('Enter a time, for example 14:30 or 2:30 pm.');
  const m = s.match(CLOCK);
  // A bare "9" is too likely to be a duration typed in the wrong box.
  if (!m || (m[2] === undefined && !m[4])) throw new Error(`"${s}" is not a time of day. Type it like 14:30, 2:30 pm or 9:05:30.`);
  let hour = Number(m[1]);
  const minute = Number(m[2] ?? 0);
  const second = Number(m[3] ?? 0);
  if (minute > 59 || second > 59) throw new Error('Minutes and seconds run from 0 to 59.');
  if (m[4]) {
    if (hour < 1 || hour > 12) throw new Error('With am or pm, hours run from 1 to 12.');
    const pm = m[4].toLowerCase().startsWith('p');
    hour = (hour % 12) + (pm ? 12 : 0);
  } else if (hour > 23) throw new Error('Hours run from 0 to 23. Midnight is 00:00.');
  return hour * HOUR + minute * MINUTE + second * SECOND;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatClock(clockMs: number): { h24: string; h12: string } {
  const h = Math.floor(clockMs / HOUR);
  const m = Math.floor((clockMs % HOUR) / MINUTE);
  const s = Math.floor((clockMs % MINUTE) / SECOND);
  const sec = s ? `:${pad(s)}` : '';
  return {
    h24: `${pad(h)}:${pad(m)}${sec}`,
    h12: `${h % 12 === 0 ? 12 : h % 12}:${pad(m)}${sec} ${h < 12 ? 'AM' : 'PM'}`,
  };
}

/** The clock reading `deltaMs` later (or earlier), and how many midnights were crossed. */
export function addToClock(clockMs: number, deltaMs: number): { clockMs: number; dayOffset: number } {
  const t = clockMs + deltaMs;
  const dayOffset = Math.floor(t / DAY);
  return { clockMs: t - dayOffset * DAY, dayOffset };
}

/** From start to end. An end earlier than the start is read as the next day, as on a night shift. */
export function clockDifference(start: number, end: number): { ms: number; crossesMidnight: boolean } {
  return end >= start ? { ms: end - start, crossesMidnight: false } : { ms: end + DAY - start, crossesMidnight: true };
}

export function dayLabel(offset: number): string {
  if (offset === 0) return 'the same day';
  if (offset === 1) return 'the next day';
  if (offset === -1) return 'the day before';
  return offset > 0 ? `${offset} days later` : `${-offset} days earlier`;
}
