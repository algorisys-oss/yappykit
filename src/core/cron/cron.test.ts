import { describe, it, expect } from 'vitest';
import { parseCron, explainCron, nextRuns, neverReason } from './cron';

const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b);

describe('parsing a cron expression', () => {
  it('expands ranges, steps, lists and names', () => {
    const c = parseCron('*/15 9-17 * JAN,jul MON-FRI');
    expect(sorted(c.minute)).toEqual([0, 15, 30, 45]);
    expect(sorted(c.hour)).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(c.dayOfMonth.size).toBe(31);
    expect(sorted(c.month)).toEqual([1, 7]);
    expect(sorted(c.dayOfWeek)).toEqual([1, 2, 3, 4, 5]);
  });

  it('reads a start with a step as running to the end, and 7 as Sunday', () => {
    expect(sorted(parseCron('5/20 * * * *').minute)).toEqual([5, 25, 45]);
    expect(sorted(parseCron('0 0 * * 7').dayOfWeek)).toEqual([0]);
    expect(sorted(parseCron('0 0 * * 5-7').dayOfWeek)).toEqual([0, 5, 6]);
    expect(sorted(parseCron('0 0-12/4 * * *').hour)).toEqual([0, 4, 8, 12]);
  });

  it('knows the @ shortcuts', () => {
    expect(parseCron('@daily').source).toBe('0 0 * * *');
    expect(parseCron('@midnight').source).toBe('0 0 * * *');
    expect(parseCron('@hourly').source).toBe('0 * * * *');
    expect(parseCron('@weekly').source).toBe('0 0 * * 0');
    expect(parseCron('@monthly').source).toBe('0 0 1 * *');
    expect(parseCron('@yearly').source).toBe('0 0 1 1 *');
    expect(parseCron('@annually').source).toBe('0 0 1 1 *');
  });

  it('names the field and the part that is wrong', () => {
    expect(() => parseCron('61 * * * *')).toThrow(/Minute: "61" is out of range\. Minutes run from 0 to 59\./);
    expect(() => parseCron('0 24 * * *')).toThrow(/Hour: "24"/);
    expect(() => parseCron('0 0 0 * *')).toThrow(/Day of month: "0"/);
    expect(() => parseCron('0 0 * FOO *')).toThrow(/Month: "FOO"/);
    expect(() => parseCron('0 0 * * 1-')).toThrow(/Day of week: "1-"/);
    expect(() => parseCron('*/0 * * * *')).toThrow(/step/);
    expect(() => parseCron('0 5-2 * * *')).toThrow(/5-2/);
  });

  it('counts the fields, and spots a seconds field', () => {
    expect(() => parseCron('* * * *')).toThrow(/5 fields.*4/);
    expect(() => parseCron('0 0 9 * * *')).toThrow(/seconds/);
    expect(() => parseCron('@reboot')).toThrow(/start-up/);
    expect(() => parseCron('')).toThrow(/Type a cron expression/);
  });
});

describe('explaining a schedule in words', () => {
  const cases: [string, string][] = [
    ['* * * * *', 'Every minute.'],
    ['*/15 * * * *', 'Every 15 minutes.'],
    ['0 * * * *', 'At minute 0 of every hour.'],
    ['0 9 * * 1-5', 'At 09:00, Monday through Friday.'],
    ['30 4 * 1,7 *', 'At 04:30, in January and July.'],
    ['0 9,17 * * *', 'At 09:00 and 17:00.'],
    ['0 0 1,15 * *', 'At 00:00, on the 1st and 15th of the month.'],
    ['0 0 1 * MON', 'At 00:00, on the 1st of the month or on Monday.'],
    ['@weekly', 'At 00:00, on Sunday.'],
    ['*/10 9-17 * * *', 'Every 10 minutes, from 09:00 through 17:59.'],
    ['15 */2 * * *', 'At minute 15 of every 2nd hour.'],
    ['0 12 */2 * MON', 'At 12:00, on every 2nd day of the month (from the 1st), but only if it is also Monday.'],
  ];
  for (const [expr, words] of cases) it(expr, () => expect(explainCron(parseCron(expr))).toBe(words));
});

const iso = (ms: number) => new Date(ms).toISOString();

describe('the next runs', () => {
  it('lists weekday runs, skipping the weekend', () => {
    const from = Date.UTC(2024, 0, 5, 10); // Friday 5 January 2024, 10:00 UTC
    const runs = nextRuns(parseCron('0 9 * * 1-5'), from, 'UTC', 3).map((r) => iso(r.ms));
    expect(runs).toEqual(['2024-01-08T09:00:00.000Z', '2024-01-09T09:00:00.000Z', '2024-01-10T09:00:00.000Z']);
  });

  it('starts after the current minute, not at it', () => {
    const from = Date.UTC(2024, 0, 1, 0, 0, 0);
    expect(iso(nextRuns(parseCron('* * * * *'), from, 'UTC', 1)[0]!.ms)).toBe('2024-01-01T00:01:00.000Z');
  });

  it('runs in the chosen time zone', () => {
    const from = Date.UTC(2024, 0, 1, 0, 0);
    expect(iso(nextRuns(parseCron('0 9 * * *'), from, 'Asia/Kolkata', 1)[0]!.ms)).toBe('2024-01-01T03:30:00.000Z');
  });

  it('finds a leap day, years away', () => {
    const from = Date.UTC(2024, 2, 1);
    const runs = nextRuns(parseCron('0 0 29 2 *'), from, 'UTC', 2).map((r) => iso(r.ms));
    expect(runs).toEqual(['2028-02-29T00:00:00.000Z', '2032-02-29T00:00:00.000Z']);
  });

  it('runs the 1st or a Monday when both days are given (the OR rule)', () => {
    const from = Date.UTC(2024, 0, 30); // Tuesday 30 January 2024
    const runs = nextRuns(parseCron('0 0 1 * 1'), from, 'UTC', 3).map((r) => iso(r.ms).slice(0, 10));
    expect(runs).toEqual(['2024-02-01', '2024-02-05', '2024-02-12']);
  });

  it('says a schedule that can never happen never runs, without searching forever', () => {
    expect(neverReason(parseCron('0 0 31 2 *'))).toMatch(/February/);
    expect(neverReason(parseCron('0 0 31 4,6 *'))).toMatch(/April and June/);
    expect(nextRuns(parseCron('0 0 31 2 *'), 0, 'UTC', 5)).toEqual([]);
    expect(neverReason(parseCron('0 0 29 2 *'))).toBeNull();
    expect(neverReason(parseCron('0 0 31 2 MON'))).toBeNull();
  });
});

describe('daylight saving time (America/New_York, 2024)', () => {
  const NY = 'America/New_York';

  it('runs a job in the skipped hour once, when the clock jumps to 03:00', () => {
    const from = Date.UTC(2024, 2, 9, 12); // 9 March, 07:00 EST
    const runs = nextRuns(parseCron('30 2 * * *'), from, NY, 2);
    expect(iso(runs[0]!.ms)).toBe('2024-03-10T07:00:00.000Z'); // 03:00 EDT
    expect(runs[0]!.dst).toBe('skipped');
    expect(iso(runs[1]!.ms)).toBe('2024-03-11T06:30:00.000Z'); // 02:30 EDT
    expect(runs[1]!.dst).toBeUndefined();
  });

  it('runs a fixed-time job in the repeated hour once, the first time round', () => {
    const from = Date.UTC(2024, 10, 2, 12);
    const runs = nextRuns(parseCron('30 1 * * *'), from, NY, 2).map((r) => iso(r.ms));
    expect(runs).toEqual(['2024-11-03T05:30:00.000Z', '2024-11-04T06:30:00.000Z']);
  });

  it('runs a repeating job through both passes of the repeated hour', () => {
    const from = Date.UTC(2024, 10, 3, 4, 45); // 00:45 EDT
    const runs = nextRuns(parseCron('*/30 1 * * *'), from, NY, 4);
    expect(runs.map((r) => iso(r.ms))).toEqual([
      '2024-11-03T05:00:00.000Z',
      '2024-11-03T05:30:00.000Z',
      '2024-11-03T06:00:00.000Z',
      '2024-11-03T06:30:00.000Z',
    ]);
    expect(runs[2]!.dst).toBe('repeated');
  });
});
