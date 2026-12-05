import { describe, expect, it } from 'vitest';
import { recorderProblem, screenSupport } from './problems';

describe('recorderProblem', () => {
  it('names the device that failed', () => {
    expect(recorderProblem('denied', 'microphone')).toMatch(/Microphone access was refused/);
    expect(recorderProblem('notFound', 'camera')).toMatch(/No camera was found/);
    expect(recorderProblem('inUse', 'microphone')).toMatch(/in use by another app/);
    expect(recorderProblem('insecure', 'camera')).toMatch(/https/);
  });

  it('treats a refused screen share as a cancelled choice too', () => {
    expect(recorderProblem('denied', 'screen')).toMatch(/cancelled or blocked/);
    expect(recorderProblem('unsupported', 'screen')).toMatch(/Phones and tablets/);
  });

  it('has a sentence for every fault', () => {
    for (const f of ['denied', 'notFound', 'inUse', 'insecure', 'unsupported', 'overconstrained', 'unknown'] as const)
      for (const d of ['microphone', 'camera', 'screen'] as const) expect(recorderProblem(f, d).length).toBeGreaterThan(20);
  });
});

describe('screenSupport', () => {
  it('needs getDisplayMedia, and says insecure when that is why it is missing', () => {
    expect(screenSupport({ getDisplayMedia: () => undefined }, true)).toBe('ok');
    expect(screenSupport(undefined, false)).toBe('insecure');
    expect(screenSupport({}, true)).toBe('unsupported');
    expect(screenSupport(undefined, true)).toBe('unsupported');
  });
});
