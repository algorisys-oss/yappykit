import { describe, expect, it } from 'vitest';
import { IDLE, elapsedMs, formatDuration, next, type RecState } from './state';

describe('recording state machine', () => {
  it('goes idle, asking, recording, paused, recording, stopped', () => {
    let s: RecState = IDLE;
    s = next(s, { type: 'ask' });
    expect(s.phase).toBe('asking');
    s = next(s, { type: 'start', at: 1000 });
    expect(s).toEqual({ phase: 'recording', since: 1000, banked: 0 });
    s = next(s, { type: 'pause', at: 3000 });
    expect(s).toEqual({ phase: 'paused', banked: 2000 });
    s = next(s, { type: 'resume', at: 10_000 });
    expect(s).toEqual({ phase: 'recording', since: 10_000, banked: 2000 });
    s = next(s, { type: 'stop', at: 10_500 });
    expect(s).toEqual({ phase: 'stopped', duration: 2500 });
  });

  it('does not count time spent paused', () => {
    const paused = next(next(next(IDLE, { type: 'ask' }), { type: 'start', at: 0 }), { type: 'pause', at: 4000 });
    expect(elapsedMs(paused, 99_000)).toBe(4000);
    expect(elapsedMs(next(paused, { type: 'stop', at: 99_000 }), 0)).toBe(4000);
  });

  it('measures a running recording against the clock', () => {
    expect(elapsedMs({ phase: 'recording', since: 500, banked: 1000 }, 2000)).toBe(2500);
    expect(elapsedMs(IDLE, 2000)).toBe(0);
  });

  it('ignores events that make no sense in the current phase', () => {
    expect(next(IDLE, { type: 'pause', at: 1 })).toBe(IDLE);
    expect(next(IDLE, { type: 'start', at: 1 })).toBe(IDLE);
    const rec: RecState = { phase: 'recording', since: 0, banked: 0 };
    expect(next(rec, { type: 'resume', at: 1 })).toBe(rec);
    expect(next(rec, { type: 'ask' })).toBe(rec);
  });

  it('fails from asking or recording, and resets to idle', () => {
    const err = next({ phase: 'asking' }, { type: 'fail', fault: 'denied' });
    expect(err).toEqual({ phase: 'error', fault: 'denied' });
    expect(next({ phase: 'recording', since: 0, banked: 0 }, { type: 'fail', fault: 'unknown' }).phase).toBe('error');
    expect(next(err, { type: 'reset' })).toBe(IDLE);
    expect(next({ phase: 'stopped', duration: 5 }, { type: 'reset' })).toBe(IDLE);
  });

  it('can ask again after an error or a finished recording', () => {
    expect(next({ phase: 'error', fault: 'inUse' }, { type: 'ask' }).phase).toBe('asking');
    expect(next({ phase: 'stopped', duration: 5 }, { type: 'ask' }).phase).toBe('asking');
  });

  it('stops while paused, and a cancelled request returns to idle', () => {
    expect(next({ phase: 'paused', banked: 700 }, { type: 'stop', at: 9 })).toEqual({ phase: 'stopped', duration: 700 });
    expect(next({ phase: 'asking' }, { type: 'reset' })).toBe(IDLE);
  });
});

describe('formatDuration', () => {
  it('shows minutes and seconds, then hours', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(1499)).toBe('0:01');
    expect(formatDuration(61_000)).toBe('1:01');
    expect(formatDuration(3_723_000)).toBe('1:02:03');
  });
  it('treats nonsense as zero', () => {
    expect(formatDuration(-5)).toBe('0:00');
    expect(formatDuration(Number.NaN)).toBe('0:00');
  });
});
