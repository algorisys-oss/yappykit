import { describe, expect, it } from 'vitest';
import { analyseFrames, COMMON_RATES } from './frames';
import { reactionStats, nextDelay, MIN_HUMAN_MS } from './reaction';
import { clickStats } from './clicks';
import { analyseDrift, DRIFT_LIMITS } from './drift';

/** Frame timestamps at `hz`, with a little noise, optionally dropping some frames. */
function frames(hz: number, count: number, drop: number[] = [], noise = 0.2): number[] {
  const out: number[] = [];
  let t = 1000;
  for (let i = 0; i < count; i++) {
    t += 1000 / hz + (((i * 7919) % 11) / 10 - 0.5) * noise;
    if (!drop.includes(i)) out.push(t);
  }
  return out;
}

describe('analyseFrames', () => {
  it('finds 60, 120 and 144 Hz and names the nearest common rate', () => {
    for (const hz of [60, 120, 144]) {
      const r = analyseFrames(frames(hz, 300))!;
      expect(r.measuredHz).toBeCloseTo(hz, 0);
      expect(r.nominalHz).toBe(hz);
    }
  });

  it('reports a rate that matches no common one as it is', () => {
    const r = analyseFrames(frames(100, 300))!;
    expect(COMMON_RATES).not.toContain(100);
    expect(r.nominalHz).toBeNull();
    expect(r.measuredHz).toBeCloseTo(100, 0);
  });

  it('counts dropped frames from intervals well over one frame', () => {
    const r = analyseFrames(frames(60, 300, [50, 100, 150]))!;
    expect(r.dropped).toBe(3);
    expect(r.nominalHz).toBe(60);
  });

  it('waits for enough frames before claiming anything', () => {
    expect(analyseFrames(frames(60, 10))).toBeNull();
  });
});

describe('reaction', () => {
  it('gives median, best and average, ignoring nothing silently', () => {
    expect(reactionStats([250, 210, 300, 230])).toEqual({ count: 4, best: 210, median: 240, average: 248 });
    expect(reactionStats([])).toBeNull();
  });

  it('waits between 1.5 and 4.5 seconds, so the change cannot be predicted', () => {
    expect(nextDelay(() => 0)).toBe(1500);
    expect(nextDelay(() => 0.999999)).toBeLessThanOrEqual(4500);
  });

  it('treats anything faster than a human can react as a guess', () => {
    expect(MIN_HUMAN_MS).toBe(100);
  });
});

describe('clickStats', () => {
  it('is clicks over the seconds the run lasted', () => {
    const clicks = Array.from({ length: 50 }, (_, i) => i * 100);
    expect(clickStats(clicks, 5000)).toEqual({ clicks: 50, cps: 10, fastestGap: 100 });
  });

  it('has no fastest gap with fewer than two clicks', () => {
    expect(clickStats([10], 5000)).toEqual({ clicks: 1, cps: 0.2, fastestGap: null });
  });
});

describe('analyseDrift', () => {
  const still = (x: number, y: number, n = 120) => Array.from({ length: n }, (_, i) => ({ x: x + (i % 2 ? 0.002 : -0.002), y }));

  it('calls a centred stick fine', () => {
    const r = analyseDrift(still(0.01, -0.01))!;
    expect(r.verdict).toBe('fine');
    expect(r.max).toBeLessThan(DRIFT_LIMITS.fine);
  });

  it('calls a stick resting a little off centre mild, the kind a game deadzone hides', () => {
    expect(analyseDrift(still(0.09, 0))!.verdict).toBe('mild');
  });

  it('calls a stick resting far off centre drift, and says which way it leans', () => {
    const r = analyseDrift(still(0, -0.3))!;
    expect(r.verdict).toBe('drift');
    expect(r.rest.y).toBeCloseTo(-0.3, 2);
    expect(r.max).toBeCloseTo(0.3, 2);
  });

  it('needs a second of samples before judging', () => {
    expect(analyseDrift(still(0, 0, 10))).toBeNull();
  });
});
