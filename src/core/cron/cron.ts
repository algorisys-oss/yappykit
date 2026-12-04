/**
 * Classic five-field cron (Vixie cron, cronie, most Linux crontabs): parse it,
 * say it in words, and list when it runs next in a given time zone.
 *
 * Two behaviours follow Vixie cron exactly, because they surprise people:
 *
 *  - Day of month and day of week. When both are restricted, a day matches if
 *    EITHER does ("0 0 1 * MON" is the 1st and every Monday). The test for
 *    "restricted" is Vixie's own: the field does not start with "*". So
 *    "*\/2" counts as unrestricted, and "0 0 *\/2 * MON" means both at once.
 *  - Daylight saving. A fixed-time job whose time is skipped by spring-forward
 *    runs once, the moment the clock jumps. In the repeated hour of fall-back
 *    a fixed-time job runs once, the first time round, while a job with "*" in
 *    its minute or hour runs through both passes. This is what cronie and
 *    Debian's cron do; systemd timers and some cloud schedulers differ, and the
 *    page says so.
 */
import { offsetMinutes, wallTime } from '../worldclock/time';

interface FieldSpec {
  name: string;
  plural: string;
  min: number;
  max: number;
  names?: readonly string[];
  namesStart?: number;
}

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const FIELDS: readonly FieldSpec[] = [
  { name: 'Minute', plural: 'Minutes', min: 0, max: 59 },
  { name: 'Hour', plural: 'Hours', min: 0, max: 23 },
  { name: 'Day of month', plural: 'Days of the month', min: 1, max: 31 },
  { name: 'Month', plural: 'Months', min: 1, max: 12, names: MONTH_NAMES, namesStart: 1 },
  { name: 'Day of week', plural: 'Days of the week', min: 0, max: 7, names: DAY_NAMES, namesStart: 0 },
];

const MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

export interface Cron {
  /** The five fields as written (a macro is expanded). */
  source: string;
  fields: readonly string[];
  minute: Set<number>;
  hour: Set<number>;
  dayOfMonth: Set<number>;
  month: Set<number>;
  /** 0 is Sunday; a 7 in the input is folded into 0. */
  dayOfWeek: Set<number>;
}

function value(token: string, spec: FieldSpec, item: string): number {
  if (/^\d+$/.test(token)) {
    const n = Number(token);
    if (n < spec.min || n > spec.max) {
      throw new Error(`${spec.name}: "${token}" is out of range. ${spec.plural} run from ${spec.min} to ${spec.max}.`);
    }
    return n;
  }
  if (spec.names) {
    const i = spec.names.indexOf(token.toUpperCase());
    if (i >= 0) return i + spec.namesStart!;
    const range = spec.name === 'Month' ? '1 to 12 or JAN to DEC' : '0 to 7 or SUN to SAT';
    throw new Error(`${spec.name}: "${token}" is not a ${spec.name.toLowerCase()}. Use ${range}.`);
  }
  throw new Error(`${spec.name}: "${item}" is not something cron understands here. Use numbers from ${spec.min} to ${spec.max}.`);
}

function parseField(text: string, spec: FieldSpec): Set<number> {
  const out = new Set<number>();
  for (const item of text.split(',')) {
    const m = item.match(/^(?:(\*)|([A-Za-z0-9]+)(?:-([A-Za-z0-9]+))?)(?:\/(\d+))?$/);
    if (!m) {
      throw new Error(
        `${spec.name}: "${item}" is not something cron understands. Use a number, a range like 1-5, a list like 1,15, a step like */10, or *.`,
      );
    }
    const [, star, a, b, stepText] = m;
    const step = stepText === undefined ? 1 : Number(stepText);
    if (step === 0) throw new Error(`${spec.name}: "${item}" has a step of 0, which never moves. Use a step of 1 or more.`);
    let lo: number;
    let hi: number;
    if (star) {
      lo = spec.min;
      hi = spec.name === 'Day of week' ? 6 : spec.max;
    } else {
      lo = value(a!, spec, item);
      // "5/20" runs from 5 to the end of the field, as Vixie cron reads it.
      hi = b !== undefined ? value(b, spec, item) : stepText !== undefined ? spec.max : lo;
      if (hi < lo) {
        throw new Error(`${spec.name}: "${item}" runs backwards. Write the smaller number first, or split it into two ranges with a comma.`);
      }
    }
    for (let v = lo; v <= hi; v += step) out.add(spec.name === 'Day of week' && v === 7 ? 0 : v);
  }
  return out;
}

export function parseCron(input: string): Cron {
  let text = input.trim();
  if (text === '') throw new Error('Type a cron expression, like 0 9 * * 1-5.');
  if (text.startsWith('@')) {
    const key = text.toLowerCase();
    if (key === '@reboot') throw new Error('@reboot runs once at start-up, not on a schedule, so it has no next runs to show.');
    const expanded = MACROS[key];
    if (!expanded) throw new Error(`"${text}" is not a cron shortcut. The shortcuts are ${Object.keys(MACROS).join(', ')}.`);
    text = expanded;
  }
  const fields = text.split(/\s+/);
  if (fields.length !== 5) {
    const extra =
      fields.length === 6 || fields.length === 7
        ? ' The extra field is probably seconds (or a year), from Quartz, Spring or AWS. Classic cron has no seconds: remove the first field.'
        : '';
    throw new Error(`A cron expression has 5 fields (minute, hour, day of month, month, day of week). This has ${fields.length}.${extra}`);
  }
  const sets = fields.map((f, i) => parseField(f, FIELDS[i]!));
  return {
    source: fields.join(' '),
    fields,
    minute: sets[0]!,
    hour: sets[1]!,
    dayOfMonth: sets[2]!,
    month: sets[3]!,
    dayOfWeek: sets[4]!,
  };
}

// ---- in words ----

const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function ordinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Sorted values, runs of three or more written "a through b". */
function describeValues(values: number[], name: (n: number) => string): string {
  const parts: string[] = [];
  for (let i = 0; i < values.length; ) {
    let j = i;
    while (j + 1 < values.length && values[j + 1] === values[j]! + 1) j++;
    if (j - i >= 2) parts.push(`${name(values[i]!)} through ${name(values[j]!)}`);
    else for (let k = i; k <= j; k++) parts.push(name(values[k]!));
    i = j + 1;
  }
  return joinList(parts);
}

const pad = (n: number) => String(n).padStart(2, '0');
const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b);
const stepOf = (field: string) => field.match(/^\*\/(\d+)$/)?.[1];
const isPlainList = (field: string) => /^\d+(,\d+)*$/.test(field);

function timePhrase(c: Cron): string {
  const [mf, hf] = c.fields as [string, string];
  const minutes = sorted(c.minute);
  const hours = sorted(c.hour);
  if (isPlainList(mf) && isPlainList(hf) && minutes.length * hours.length <= 6) {
    return `At ${joinList(hours.flatMap((h) => minutes.map((m) => `${pad(h)}:${pad(m)}`)))}`;
  }
  let phrase: string;
  const ms = stepOf(mf);
  if (mf === '*') phrase = 'Every minute';
  else if (ms) phrase = `Every ${ms} minutes`;
  else if (minutes.length === 1) phrase = `At minute ${minutes[0]}`;
  else phrase = `At minutes ${describeValues(minutes, String)}`;

  const at = phrase.startsWith('At');
  const hs = stepOf(hf);
  const range = hf.match(/^(\d+)-(\d+)$/);
  if (hf === '*') return at ? `${phrase} of every hour` : phrase;
  if (hs) return at ? `${phrase} of every ${ordinal(Number(hs))} hour` : `${phrase}, during every ${ordinal(Number(hs))} hour`;
  if (range) return `${phrase}, from ${pad(Number(range[1]))}:00 through ${pad(Number(range[2]))}:59`;
  const list = describeValues(hours, (h) => `${pad(h)}:00`);
  return at ? `${phrase} of the hour starting ${list}` : `${phrase}, during the hour starting ${list}`;
}

function domText(field: string, set: Set<number>): string {
  const s = stepOf(field);
  if (s) return `every ${ordinal(Number(s))} day of the month (from the 1st)`;
  return `the ${describeValues(sorted(set), ordinal)} of the month`;
}

/** Monday first, the way a week is read. */
function dowText(field: string, set: Set<number>): { text: string; run: boolean } {
  const s = stepOf(field);
  if (s) return { text: `every ${ordinal(Number(s))} day of the week (from Sunday)`, run: false };
  const mondayFirst = sorted(new Set([...set].map((d) => (d === 0 ? 7 : d))));
  const text = describeValues(mondayFirst, (d) => DAYS_LONG[d % 7]!);
  return { text, run: !text.includes(',') && !text.includes(' and ') && text.includes(' through ') };
}

function dayPhrase(c: Cron): string {
  const [, , df, , wf] = c.fields as [string, string, string, string, string];
  if (df === '*' && wf === '*') return '';
  const dom = df === '*' ? null : domText(df, c.dayOfMonth);
  const dow = wf === '*' ? null : dowText(wf, c.dayOfWeek);
  if (dom && !dow) return `, on ${dom}`;
  if (dow && !dom) return dow.run ? `, ${dow.text}` : `, on ${dow.text}`;
  if (!df.startsWith('*') && !wf.startsWith('*')) return `, on ${dom} or on ${dow!.text}`;
  return `, on ${dom}, but only if it is also ${dow!.text}`;
}

function monthPhrase(c: Cron): string {
  const mf = c.fields[3]!;
  if (mf === '*') return '';
  const s = stepOf(mf);
  if (s) return `, in every ${ordinal(Number(s))} month (from January)`;
  return `, in ${describeValues(sorted(c.month), (m) => MONTHS_LONG[m - 1]!)}`;
}

export function explainCron(c: Cron): string {
  return `${timePhrase(c)}${dayPhrase(c)}${monthPhrase(c)}.`;
}

// ---- when it runs ----

const MAX_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Whether the day test is the day of month alone, as Vixie's rule decides it. */
function dayOfMonthDecides(c: Cron): boolean {
  const [, , df, , wf] = c.fields as [string, string, string, string, string];
  if (wf === '*') return true;
  // Both restricted: OR, so a day of the week can carry it.
  if (!df.startsWith('*') && !wf.startsWith('*')) return false;
  // One of them starts with "*": AND, and the day of month still has to exist.
  return true;
}

/** Why a schedule can never run, or null when it can. */
export function neverReason(c: Cron): string | null {
  if (!dayOfMonthDecides(c)) return null;
  const months = sorted(c.month);
  const days = sorted(c.dayOfMonth);
  const possible = months.some((m) => days.some((d) => d <= MAX_DAYS[m - 1]!));
  if (possible) return null;
  const dayWords = days.length === 1 ? `Day ${days[0]} never comes` : `Days ${joinList(days.map(String))} never come`;
  return `${dayWords} in ${joinList(months.map((m) => MONTHS_LONG[m - 1]!))}, so this schedule never runs.`;
}

export interface Run {
  ms: number;
  /**
   * skipped: the time did not exist that night (spring-forward); cron runs it when the clock jumps.
   * repeated: the second pass through an hour that happened twice (fall-back).
   */
  dst?: 'skipped' | 'repeated';
}

function dayMatches(c: Cron, year: number, month: number, day: number): boolean {
  if (!c.month.has(month)) return false;
  const [, , df, , wf] = c.fields as [string, string, string, string, string];
  const dom = c.dayOfMonth.has(day);
  const dow = c.dayOfWeek.has(new Date(Date.UTC(year, month - 1, day)).getUTCDay());
  if (df.startsWith('*') || wf.startsWith('*')) return dom && dow;
  return dom || dow;
}

const wallNaive = (zone: string, t: number) => t + offsetMinutes(zone, t) * 60_000;

/** Every instant a wall clock in `zone` shows the naive time `w`: none, one or two. */
function instantsFor(zone: string, w: number): { instants: number[]; offsets: number[] } {
  const offsets = [...new Set([offsetMinutes(zone, w - 86_400_000), offsetMinutes(zone, w), offsetMinutes(zone, w + 86_400_000)])];
  const instants = [...new Set(offsets.map((o) => w - o * 60_000))].filter((t) => wallNaive(zone, t) === w).sort((a, b) => a - b);
  return { instants, offsets };
}

/** The instant the clock jumped over the skipped wall time `w`. */
function jumpAfter(zone: string, w: number, offsets: number[]): number {
  let lo = w - Math.max(...offsets) * 60_000;
  let hi = w - Math.min(...offsets) * 60_000;
  while (hi - lo > 60_000) {
    const mid = lo + Math.floor((hi - lo) / 120_000) * 60_000;
    if (wallNaive(zone, mid) >= w) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** Nine years: long enough for a leap day to come round even across 2100, which is not a leap year. */
const SEARCH_DAYS = 366 * 9;

/** The next `count` runs strictly after `from`, in `zone`. */
export function nextRuns(c: Cron, from: number, zone: string, count: number): Run[] {
  if (neverReason(c) || count <= 0) return [];
  const runs: Run[] = [];
  const start = wallTime(zone, from);
  const minutes = sorted(c.minute);
  const hours = sorted(c.hour);
  const wildcard = c.fields[0]!.startsWith('*') || c.fields[1]!.startsWith('*');

  for (let i = 0; i < SEARCH_DAYS && runs.length < count; i++) {
    const date = new Date(Date.UTC(start.year, start.month - 1, start.day + i));
    const y = date.getUTCFullYear();
    const mo = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    if (!dayMatches(c, y, mo, d)) continue;

    const today = new Map<number, Run>();
    for (const h of hours) {
      for (const m of minutes) {
        const w = Date.UTC(y, mo - 1, d, h, m);
        const { instants, offsets } = instantsFor(zone, w);
        if (instants.length === 0) {
          const t = jumpAfter(zone, w, offsets);
          if (!today.has(t)) today.set(t, { ms: t, dst: 'skipped' });
          continue;
        }
        today.set(instants[0]!, { ms: instants[0]! });
        if (instants.length > 1 && wildcard) today.set(instants[1]!, { ms: instants[1]!, dst: 'repeated' });
      }
    }
    for (const run of [...today.values()].sort((a, b) => a.ms - b.ms)) {
      if (run.ms > from && runs.length < count) runs.push(run);
    }
  }
  return runs;
}
