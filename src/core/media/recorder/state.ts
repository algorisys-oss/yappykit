/**
 * The life of one recording, as a pure state machine.
 *
 * The three recorder pages (voice, webcam, screen) share it, so "Pause" can
 * never be pressed before anything is recording and a paused stretch never
 * counts toward the length. Time is passed in with each event rather than
 * read here, which keeps the machine testable and lets the page drive the
 * clock from whatever it trusts (performance.now()).
 */
import type { MediaFault } from '../diagnose';

export type RecState =
  | { phase: 'idle' }
  /** Waiting on the browser's permission prompt or the screen picker. */
  | { phase: 'asking' }
  /** `banked` is the length recorded before the last resume; `since` is when that resume happened. */
  | { phase: 'recording'; since: number; banked: number }
  | { phase: 'paused'; banked: number }
  | { phase: 'stopped'; duration: number }
  | { phase: 'error'; fault: MediaFault };

export type RecEvent =
  | { type: 'ask' }
  | { type: 'start'; at: number }
  | { type: 'pause'; at: number }
  | { type: 'resume'; at: number }
  | { type: 'stop'; at: number }
  | { type: 'fail'; fault: MediaFault }
  | { type: 'reset' };

export const IDLE: RecState = { phase: 'idle' };

/** The state after `e`; an event that makes no sense now returns `s` itself. */
export function next(s: RecState, e: RecEvent): RecState {
  switch (e.type) {
    case 'ask':
      return s.phase === 'idle' || s.phase === 'stopped' || s.phase === 'error' ? { phase: 'asking' } : s;
    case 'start':
      return s.phase === 'asking' ? { phase: 'recording', since: e.at, banked: 0 } : s;
    case 'pause':
      return s.phase === 'recording' ? { phase: 'paused', banked: s.banked + (e.at - s.since) } : s;
    case 'resume':
      return s.phase === 'paused' ? { phase: 'recording', since: e.at, banked: s.banked } : s;
    case 'stop':
      if (s.phase === 'recording') return { phase: 'stopped', duration: s.banked + (e.at - s.since) };
      if (s.phase === 'paused') return { phase: 'stopped', duration: s.banked };
      return s;
    case 'fail':
      return s.phase === 'asking' || s.phase === 'recording' || s.phase === 'paused' ? { phase: 'error', fault: e.fault } : s;
    case 'reset':
      return IDLE;
  }
}

/** Recorded length in milliseconds at time `now`. */
export function elapsedMs(s: RecState, now: number): number {
  switch (s.phase) {
    case 'recording':
      return s.banked + Math.max(0, now - s.since);
    case 'paused':
      return s.banked;
    case 'stopped':
      return s.duration;
    default:
      return 0;
  }
}

/** 0:07, 12:34, 1:02:03. Rounded to the nearest second. */
export function formatDuration(ms: number): string {
  const total = Number.isFinite(ms) && ms > 0 ? Math.round(ms / 1000) : 0;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
